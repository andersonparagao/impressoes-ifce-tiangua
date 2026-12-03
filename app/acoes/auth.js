'use server';
import { redirect } from 'next/navigation';
import { supabaseServidor, supabaseAdmin } from '@/lib/supabase/servidor';
import { usuarioAtual, validarSenha, emailInstitucionalValido } from '@/lib/auth';
import { comMensagem } from '@/lib/mensagens';
import { criarConta } from '@/lib/contas';

export async function sair() {
  const supabase = await supabaseServidor();
  await supabase.auth.signOut();
  redirect('/entrar');
}

export async function trocarSenha(formData) {
  const usuario = await usuarioAtual();
  if (!usuario) redirect('/entrar');
  const atual = String(formData.get('senha_atual') || '');
  const nova = String(formData.get('nova_senha') || '');
  const confirmacao = String(formData.get('confirmacao') || '');
  if (!atual) return { erro: 'Informe a senha atual.' };
  if (nova !== confirmacao) return { erro: 'A confirmação não corresponde à nova senha.' };
  if (nova === atual) return { erro: 'A nova senha deve ser diferente da atual.' };
  const erros = validarSenha(nova, usuario.email);
  if (erros.length) return { erro: erros };

  const supabase = await supabaseServidor();
  const { error: erroAtual } = await supabase.auth.signInWithPassword({ email: usuario.email, password: atual });
  if (erroAtual) return { erro: 'A senha atual está incorreta.' };
  const { error } = await supabase.auth.updateUser({ password: nova });
  if (error) return { erro: `Não foi possível alterar a senha: ${error.message}` };
  redirect(comMensagem('/', 'ok', 'Senha alterada com sucesso.'));
}

export async function existeAdministrador() {
  const { count, error } = await supabaseAdmin()
    .from('perfis')
    .select('id', { count: 'exact', head: true })
    .eq('papel', 'ADMINISTRADOR');
  if (error) throw new Error('A chave secreta do Supabase foi recusada. Confira SUPABASE_SECRET_KEY no Vercel.');
  return (count || 0) > 0;
}

export async function configuracaoInicial(formData) {
  if (await existeAdministrador()) redirect('/entrar');
  const email = String(formData.get('email') || '').trim().toLowerCase();
  const nome = String(formData.get('nome') || '').trim();
  const sobrenome = String(formData.get('sobrenome') || '').trim();
  const senha = String(formData.get('senha') || '');
  const confirmacao = String(formData.get('confirmacao') || '');
  const erros = [];
  if (!emailInstitucionalValido(email)) erros.push('Use um e-mail que termine exatamente em @ifce.edu.br.');
  if (!nome) erros.push('Informe o nome.');
  if (senha !== confirmacao) erros.push('A confirmação não corresponde à senha.');
  erros.push(...validarSenha(senha, email));
  if (erros.length) return { erro: erros };

  const resultado = await criarConta({ email, nome, sobrenome, papel: 'ADMINISTRADOR', senha });
  if (resultado.erro) return resultado;
  redirect(comMensagem('/entrar', 'ok', 'Administrador criado. Entre com o e-mail e a senha que você definiu.'));
}
