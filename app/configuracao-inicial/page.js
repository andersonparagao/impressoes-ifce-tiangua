import { redirect } from 'next/navigation';
import { configuracaoInicial, existeAdministrador } from '@/app/acoes/auth';
import FormServidor from '@/components/FormServidor';

export const metadata = { title: 'Configuração inicial — IFCE Impressões' };

export default async function ConfiguracaoInicial() {
  let jaExiste = false;
  let erroConfiguracao = null;
  try {
    jaExiste = await existeAdministrador();
  } catch (erro) {
    erroConfiguracao = erro.message;
  }
  if (jaExiste) redirect('/entrar');
  if (erroConfiguracao) {
    return (
      <div className="confirm-page container-xl">
        <section className="content-card confirm-card">
          <div className="danger-icon">!</div>
          <span className="eyebrow">Configuração</span>
          <h1>Chave secreta do Supabase</h1>
          <p>{erroConfiguracao}</p>
        </section>
      </div>
    );
  }
  return (
    <div className="login-page">
      <section className="login-hero">
        <div className="login-copy">
          <img className="ifce-login-logo" src="/img/logo-vertical-branco.png" alt="IFCE Campus Tianguá" />
          <span className="eyebrow">Primeiro acesso</span>
          <h1>Crie a conta do administrador.</h1>
          <p>Esta página só funciona enquanto não houver nenhum administrador. Depois, os demais usuários são cadastrados em Administração.</p>
        </div>
      </section>
      <section className="login-panel">
        <div className="login-card">
          <span className="eyebrow">Configuração inicial</span>
          <h2>Administrador</h2>
          <p className="text-muted">Use seu e-mail institucional e escolha uma senha forte.</p>
          <FormServidor acao={configuracaoInicial} className="login-form">
            <div className="mb-3">
              <label className="form-label" htmlFor="email">E-mail institucional</label>
              <input id="email" name="email" type="email" className="form-control" placeholder="nome@ifce.edu.br" required />
            </div>
            <div className="row g-3 mb-3">
              <div className="col-6">
                <label className="form-label" htmlFor="nome">Nome</label>
                <input id="nome" name="nome" className="form-control" required />
              </div>
              <div className="col-6">
                <label className="form-label" htmlFor="sobrenome">Sobrenome</label>
                <input id="sobrenome" name="sobrenome" className="form-control" />
              </div>
            </div>
            <div className="mb-3">
              <label className="form-label" htmlFor="senha">Senha</label>
              <input id="senha" name="senha" type="password" className="form-control" autoComplete="new-password" required />
            </div>
            <div className="mb-3">
              <label className="form-label" htmlFor="confirmacao">Confirmação da senha</label>
              <input id="confirmacao" name="confirmacao" type="password" className="form-control" autoComplete="new-password" required />
            </div>
            <button className="btn btn-primary btn-lg w-100" type="submit">Criar administrador</button>
          </FormServidor>
        </div>
      </section>
    </div>
  );
}
