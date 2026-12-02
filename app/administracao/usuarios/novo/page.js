import Link from 'next/link';
import { exigirAdmin } from '@/lib/auth';
import { criarUsuario } from '@/app/acoes/admin';
import FormServidor from '@/components/FormServidor';
import CamposUsuario from '@/components/CamposUsuario';

export const metadata = { title: 'Adicionar usuário — Administração' };

export default async function NovoUsuario() {
  await exigirAdmin();
  return (
    <>
      <div className="page-heading"><Link className="back-link" href="/administracao/usuarios">← Usuários</Link><span className="eyebrow">Administração</span><h1>Adicionar usuário</h1><p>Informe o e-mail institucional, o nome, o perfil e uma senha inicial.</p></div>
      <section className="content-card form-card">
        <FormServidor acao={criarUsuario}>
          <CamposUsuario novo />
          <div className="form-actions"><Link className="btn btn-light" href="/administracao/usuarios">Cancelar</Link><button className="btn btn-primary" type="submit">Cadastrar usuário</button></div>
        </FormServidor>
      </section>
    </>
  );
}
