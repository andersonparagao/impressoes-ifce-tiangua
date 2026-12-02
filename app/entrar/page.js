import { redirect } from 'next/navigation';
import { usuarioAtual } from '@/lib/auth';
import { existeAdministrador } from '@/app/acoes/auth';
import LoginForm from './LoginForm';

export const metadata = { title: 'Entrar — IFCE Impressões' };

export default async function Entrar({ searchParams }) {
  if (await usuarioAtual()) redirect('/');
  let semAdmin = false;
  try {
    semAdmin = !(await existeAdministrador());
  } catch {
    semAdmin = false;
  }
  const { next } = await searchParams;
  return (
    <div className="login-page">
      <section className="login-hero">
        <div className="login-copy">
          <img className="ifce-login-logo" src="/img/logo-vertical-branco.png" alt="IFCE Campus Tianguá" />
          <span className="eyebrow">IFCE · Campus Tianguá</span>
          <h1>Solicitações de impressão, organizadas em um só lugar.</h1>
          <p>Envie materiais, acompanhe a fila e consulte o histórico de forma segura usando sua conta institucional.</p>
          <div className="login-features">
            <span>PDF protegido</span><span>Acompanhamento em tempo real</span><span>Relatórios gerenciais</span>
          </div>
        </div>
      </section>
      <section className="login-panel">
        <div className="login-card">
          <span className="eyebrow">Acesso ao sistema</span>
          <h2>Bem-vindo</h2>
          <p className="text-muted">Entre com o e-mail institucional e a senha cadastrados pela administração.</p>
          {semAdmin && (
            <div className="alert alert-warning small mt-3">
              Nenhum administrador cadastrado ainda. <a href="/configuracao-inicial">Fazer a configuração inicial</a>.
            </div>
          )}
          <LoginForm next={typeof next === 'string' ? next : '/'} />
          <div className="security-note">
            <strong>Acesso seguro</strong>
            <span>As senhas são armazenadas de forma protegida pelo Supabase Auth, e os PDFs ficam em armazenamento privado.</span>
          </div>
        </div>
      </section>
    </div>
  );
}
