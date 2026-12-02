import Link from 'next/link';
import { exigirUsuario } from '@/lib/auth';
import { trocarSenha } from '@/app/acoes/auth';
import FormServidor from '@/components/FormServidor';

export const metadata = { title: 'Alterar senha' };

export default async function AlterarSenha() {
  await exigirUsuario();
  return (
    <>
      <div className="page-heading">
        <Link className="back-link" href="/">← Voltar</Link>
        <span className="eyebrow">Minha conta</span>
        <h1>Alterar senha</h1>
        <p>Informe a senha atual e escolha uma nova senha com pelo menos 8 caracteres.</p>
      </div>
      <div className="row g-4">
        <div className="col-lg-6">
          <section className="content-card form-card">
            <FormServidor acao={trocarSenha}>
              <div className="mb-3">
                <label className="form-label" htmlFor="senha_atual">Senha atual</label>
                <input id="senha_atual" name="senha_atual" type="password" className="form-control" autoComplete="current-password" required />
              </div>
              <div className="mb-3">
                <label className="form-label" htmlFor="nova_senha">Nova senha</label>
                <input id="nova_senha" name="nova_senha" type="password" className="form-control" autoComplete="new-password" required />
              </div>
              <div className="mb-3">
                <label className="form-label" htmlFor="confirmacao">Confirmação da nova senha</label>
                <input id="confirmacao" name="confirmacao" type="password" className="form-control" autoComplete="new-password" required />
              </div>
              <div className="form-actions">
                <Link className="btn btn-light" href="/">Cancelar</Link>
                <button className="btn btn-primary" type="submit">Salvar nova senha</button>
              </div>
            </FormServidor>
          </section>
        </div>
      </div>
    </>
  );
}
