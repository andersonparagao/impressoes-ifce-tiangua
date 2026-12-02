'use server';
import { redirect } from 'next/navigation';
import { supabaseAdmin } from '@/lib/supabase/servidor';
import { emailInstitucionalValido, PAPEIS, usuarioAtual, validarSenha } from '@/lib/auth';
import { comMensagem } from '@/lib/mensagens';
import { criarConta } from '@/lib/contas';

async function exigirAdmin() {
  const usuario = await usuarioAtual();
  if (!usuario) redirect('/entrar');
  if (!usuario.ehAdmin) redirect(comMensagem('/', 'erro', 'Esta área é exclusiva dos administradores.'));
  return usuario;
}

const texto = (fd, campo) => String(fd.get(campo) || '').trim();

// ---------- Usuários ----------
export async function criarUsuario(formData) {
  await exigirAdmin();
  const email = texto(formData, 'email').toLowerCase();
  const nome = texto(formData, 'nome');
  const sobrenome = texto(formData, 'sobrenome');
  const papel = texto(formData, 'papel');
  const senha = String(formData.get('senha') || '');
  const confirmacao = String(formData.get('confirmacao') || '');
  const erros = [];
  if (!emailInstitucionalValido(email)) erros.push('Use um e-mail que termine exatamente em @ifce.edu.br.');
  if (!nome) erros.push('Informe o nome.');
  if (!PAPEIS[papel]) erros.push('Selecione o perfil.');
  if (senha !== confirmacao) erros.push('A confirmação não corresponde à senha.');
  erros.push(...validarSenha(senha, email));
  if (erros.length) return { erro: erros };

  const resultado = await criarConta({ email, nome, sobrenome, papel, senha });
  if (resultado.erro) return resultado;
  redirect(comMensagem('/administracao/usuarios', 'ok', `Usuário ${email} cadastrado.`));
}

export async function atualizarUsuario(id, formData) {
  const eu = await exigirAdmin();
  const admin = supabaseAdmin();
  const { data: atual } = await admin.from('perfis').select('*').eq('id', id).maybeSingle();
  if (!atual) redirect(comMensagem('/administracao/usuarios', 'erro', 'Usuário não encontrado.'));

  const email = texto(formData, 'email').toLowerCase();
  const nome = texto(formData, 'nome');
  const sobrenome = texto(formData, 'sobrenome');
  const papel = texto(formData, 'papel');
  const ativo = formData.get('ativo') === 'on';
  const senha = String(formData.get('senha') || '');
  const confirmacao = String(formData.get('confirmacao') || '');
  const erros = [];
  if (!emailInstitucionalValido(email)) erros.push('Use um e-mail que termine exatamente em @ifce.edu.br.');
  if (!nome) erros.push('Informe o nome.');
  if (!PAPEIS[papel]) erros.push('Selecione o perfil.');
  if (id === eu.id && (papel !== 'ADMINISTRADOR' || !ativo)) {
    erros.push('Você não pode remover o próprio acesso de administrador nem desativar a própria conta.');
  }
  if (senha || confirmacao) {
    if (senha !== confirmacao) erros.push('A confirmação não corresponde à nova senha.');
    erros.push(...validarSenha(senha, email));
  }
  if (erros.length) return { erro: erros };

  const mudancasAuth = { ban_duration: ativo ? 'none' : '876000h' };
  if (email !== atual.email) Object.assign(mudancasAuth, { email, email_confirm: true });
  if (senha) mudancasAuth.password = senha;
  const { error: erroAuth } = await admin.auth.admin.updateUserById(id, mudancasAuth);
  if (erroAuth) {
    if (/already|registered|exists/i.test(erroAuth.message)) return { erro: 'Já existe uma conta com este e-mail.' };
    return { erro: `Não foi possível atualizar a conta: ${erroAuth.message}` };
  }
  const { error } = await admin.from('perfis').update({ email, nome, sobrenome, papel, ativo }).eq('id', id);
  if (error) return { erro: 'Não foi possível salvar o perfil. Tente novamente.' };
  redirect(comMensagem('/administracao/usuarios', 'ok', `Usuário ${email} atualizado.`));
}

// ---------- Cursos ----------
export async function salvarCurso(id, formData) {
  await exigirAdmin();
  const nome = texto(formData, 'nome');
  const sigla = texto(formData, 'sigla');
  const ativo = formData.get('ativo') === 'on';
  if (!nome) return { erro: 'Informe o nome do curso.' };
  if (nome.length > 150 || sigla.length > 20) return { erro: 'Nome até 150 caracteres e sigla até 20.' };
  const admin = supabaseAdmin();
  const consulta = id
    ? admin.from('cursos').update({ nome, sigla, ativo }).eq('id', id)
    : admin.from('cursos').insert({ nome, sigla, ativo });
  const { error } = await consulta;
  if (error) {
    return { erro: error.code === '23505' ? 'Já existe um curso com este nome.' : 'Não foi possível salvar o curso.' };
  }
  redirect(comMensagem('/administracao/cursos', 'ok', `Curso “${nome}” salvo.`));
}

export async function excluirCurso(id) {
  await exigirAdmin();
  const { error } = await supabaseAdmin().from('cursos').delete().eq('id', id);
  if (error) {
    return {
      erro: error.code === '23503'
        ? 'Este curso possui solicitações e não pode ser excluído. Desmarque “Ativo” para ocultá-lo.'
        : 'Não foi possível excluir o curso.',
    };
  }
  redirect(comMensagem('/administracao/cursos', 'ok', 'Curso excluído.'));
}

// ---------- Disciplinas ----------
export async function salvarDisciplina(id, formData) {
  await exigirAdmin();
  const nome = texto(formData, 'nome');
  const ativo = formData.get('ativo') === 'on';
  const cursos = formData.getAll('cursos').map(Number).filter(Boolean);
  const erros = [];
  if (!nome) erros.push('Informe o nome da disciplina.');
  if (nome.length > 150) erros.push('O nome deve ter até 150 caracteres.');
  if (!cursos.length) erros.push('Selecione pelo menos um curso.');
  if (erros.length) return { erro: erros };

  const admin = supabaseAdmin();
  let disciplinaId = id;
  if (id) {
    const { error } = await admin.from('disciplinas').update({ nome, ativo }).eq('id', id);
    if (error) return { erro: error.code === '23505' ? 'Já existe uma disciplina com este nome.' : 'Não foi possível salvar a disciplina.' };
  } else {
    const { data, error } = await admin.from('disciplinas').insert({ nome, ativo }).select('id').single();
    if (error) return { erro: error.code === '23505' ? 'Já existe uma disciplina com este nome.' : 'Não foi possível salvar a disciplina.' };
    disciplinaId = data.id;
  }
  await admin.from('disciplina_cursos').delete().eq('disciplina_id', disciplinaId);
  const { error: erroVinculo } = await admin
    .from('disciplina_cursos')
    .insert(cursos.map((curso_id) => ({ disciplina_id: disciplinaId, curso_id })));
  if (erroVinculo) return { erro: 'A disciplina foi salva, mas não foi possível vincular os cursos. Tente novamente.' };
  redirect(comMensagem('/administracao/disciplinas', 'ok', `Disciplina “${nome}” salva.`));
}

export async function excluirDisciplina(id) {
  await exigirAdmin();
  const { error } = await supabaseAdmin().from('disciplinas').delete().eq('id', id);
  if (error) {
    return {
      erro: error.code === '23503'
        ? 'Esta disciplina possui solicitações e não pode ser excluída. Desmarque “Ativa” para ocultá-la.'
        : 'Não foi possível excluir a disciplina.',
    };
  }
  redirect(comMensagem('/administracao/disciplinas', 'ok', 'Disciplina excluída.'));
}
