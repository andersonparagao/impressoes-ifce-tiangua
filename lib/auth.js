import { cache } from 'react';
import { redirect } from 'next/navigation';
import { supabaseServidor } from '@/lib/supabase/servidor';
import { comMensagem } from '@/lib/mensagens';

export const PAPEIS = {
  DOCENTE: 'Docente',
  FUNCIONARIO: 'Funcionário da impressão',
  ADMINISTRADOR: 'Administrador',
};

// Usuário logado + perfil ativo (null quando não há sessão ou a conta está desativada).
export const usuarioAtual = cache(async () => {
  const supabase = await supabaseServidor();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: perfil } = await supabase.from('perfis').select('*').eq('id', user.id).maybeSingle();
  if (!perfil || !perfil.ativo) return null;
  return {
    ...perfil,
    nomeExibicao: `${perfil.nome} ${perfil.sobrenome}`.trim() || perfil.email,
    papelExibicao: PAPEIS[perfil.papel],
    podeOperar: perfil.papel === 'FUNCIONARIO' || perfil.papel === 'ADMINISTRADOR',
    ehAdmin: perfil.papel === 'ADMINISTRADOR',
  };
});

export async function exigirUsuario() {
  const usuario = await usuarioAtual();
  if (!usuario) redirect('/entrar');
  return usuario;
}

export async function exigirEquipe() {
  const usuario = await exigirUsuario();
  if (!usuario.podeOperar) {
    redirect(comMensagem('/painel', 'erro', 'Esta área é exclusiva da equipe de impressão.'));
  }
  return usuario;
}

export async function exigirAdmin() {
  const usuario = await exigirUsuario();
  if (!usuario.ehAdmin) {
    redirect(comMensagem('/', 'erro', 'Esta área é exclusiva dos administradores.'));
  }
  return usuario;
}

export { validarSenha, emailInstitucionalValido, DOMINIO_INSTITUCIONAL } from '@/lib/validacao';
