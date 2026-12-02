import Link from 'next/link';
import { exigirAdmin } from '@/lib/auth';
import { supabaseServidor } from '@/lib/supabase/servidor';
import { salvarCurso } from '@/app/acoes/admin';
import FormServidor from '@/components/FormServidor';
import CamposCurso from '@/components/CamposCurso';

export const metadata = { title: 'Cursos — Administração' };

export default async function Cursos() {
  await exigirAdmin();
  const supabase = await supabaseServidor();
  const { data: cursos } = await supabase.from('cursos').select('*').order('nome');
  return (
    <>
      <div className="page-heading"><Link className="back-link" href="/administracao">← Administração</Link><span className="eyebrow">Administração</span><h1>Cursos</h1><p>Cursos inativos não aparecem no formulário de solicitação.</p></div>
      <div className="row g-4">
        <div className="col-lg-8">
          <section className="content-card">
            <div className="table-responsive">
              <table className="table align-middle app-table mb-0">
                <thead><tr><th>Nome</th><th>Sigla</th><th>Situação</th><th></th></tr></thead>
                <tbody>
                  {(cursos || []).map((c) => (
                    <tr key={c.id}>
                      <td><strong>{c.nome}</strong></td><td>{c.sigla || '—'}</td>
                      <td>{c.ativo ? <span className="status-badge status-impresso">Ativo</span> : <span className="status-badge status-inativo">Inativo</span>}</td>
                      <td className="text-end"><Link className="btn btn-sm btn-outline-secondary" href={`/administracao/cursos/${c.id}`}>Editar</Link></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
        <div className="col-lg-4">
          <section className="content-card form-card">
            <h2 className="h6 fw-bold mb-3">Adicionar curso</h2>
            <FormServidor acao={salvarCurso.bind(null, null)}>
              <CamposCurso />
              <div className="form-actions"><button className="btn btn-primary" type="submit">Adicionar</button></div>
            </FormServidor>
          </section>
        </div>
      </div>
    </>
  );
}
