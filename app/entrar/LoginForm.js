'use client';
import { useState } from 'react';
import { supabaseNavegador } from '@/lib/supabase/navegador';

function destinoSeguro(next) {
  return typeof next === 'string' && next.startsWith('/') && !next.startsWith('//') && !next.startsWith('/\\') ? next : '/';
}

// O login acontece no navegador: o limite de tentativas do Supabase vale por IP de cada usuário.
export default function LoginForm({ next }) {
  const [erro, setErro] = useState(null);
  const [enviando, setEnviando] = useState(false);

  async function enviar(evento) {
    evento.preventDefault();
    const dados = new FormData(evento.currentTarget);
    const email = String(dados.get('email') || '').trim().toLowerCase();
    const senha = String(dados.get('senha') || '');
    if (!email || !senha) {
      setErro('Informe o e-mail institucional e a senha.');
      return;
    }
    setEnviando(true);
    setErro(null);
    const supabase = supabaseNavegador();
    const { data, error } = await supabase.auth.signInWithPassword({ email, password: senha });
    if (error) {
      setEnviando(false);
      if (/banned/i.test(error.message)) setErro('Esta conta está desativada.');
      else if (/rate|too many/i.test(error.message)) setErro('Muitas tentativas. Aguarde alguns minutos e tente novamente.');
      else setErro('E-mail ou senha inválidos. Verifique os dados informados.');
      return;
    }
    const { data: perfil } = await supabase.from('perfis').select('ativo').eq('id', data.user.id).maybeSingle();
    if (!perfil?.ativo) {
      await supabase.auth.signOut();
      setEnviando(false);
      setErro('Esta conta está desativada.');
      return;
    }
    window.location.assign(destinoSeguro(next));
  }

  return (
    <form onSubmit={enviar} className="login-form" noValidate>
      {erro && <div className="alert alert-danger py-2 small">{erro}</div>}
      <div className="mb-3">
        <label className="form-label" htmlFor="id_email">E-mail institucional</label>
        <input id="id_email" name="email" type="email" className="form-control form-control-lg" placeholder="nome@ifce.edu.br" autoComplete="email" autoFocus required />
      </div>
      <div className="mb-3">
        <label className="form-label" htmlFor="id_senha">Senha</label>
        <input id="id_senha" name="senha" type="password" className="form-control form-control-lg" placeholder="Digite sua senha" autoComplete="current-password" required />
      </div>
      <button className="btn btn-primary btn-lg w-100" type="submit" disabled={enviando}>
        {enviando ? 'Entrando…' : 'Entrar'}
      </button>
    </form>
  );
}
