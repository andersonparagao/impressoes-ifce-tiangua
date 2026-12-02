import Link from 'next/link';
import { exigirAdmin } from '@/lib/auth';
import { supabaseServidor } from '@/lib/supabase/servidor';

export const metadata = { title: 'Disciplinas — Administração' };

export default async function Disciplinas() {
  await exigirAdmin();
  const supabase = await supabaseServidor();
  const { data: disciplinas } = await supabase.from('disciplinas').select('id, nome, ativo, cursos(nome, sigla)').order('nome');
  return (
    <>
      <div className="page-heading d-flex flex-column flex-md-row justify-content-between align-items-md-end gap-3">
        <div><Link className="back-link" href="/administracao">← Administração</Link><span className="eyebrow">Administração</span><h1>Disciplinas</h1><p>Cada disciplina aparece no formulário apenas para os cursos marcados.</p></div>
        <Link className="btn btn-primary" href="/administracao/disciplinas/nova">+ Adicionar disciplina</Link>
      </div>
      <section className="content-card">
        <div className="table-responsive">
          <table className="table align-middle app-table mb-0">
            <thead><tr><th>Nome</th><th>Cursos</th><th>Situação</th><th></th></tr></thead>
            <tbody>
              {(disciplinas || []).map((d) => (
                <tr key={d.id}>
                  <td><strong>{d.nome}</strong></td>
                  <td>{(d.cursos || []).map((c) => c.sigla || c.nome).join(', ') || '—'}</td>
                  <td>{d.ativo ? <span className="status-badge status-impresso">Ativa</span> : <span className="status-badge status-inativo">Inativa</span>}</td>
                  <td className="text-end"><Link className="btn btn-sm btn-outline-secondary" href={`/administracao/disciplinas/${d.id}`}>Editar</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
