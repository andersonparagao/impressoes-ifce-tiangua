import Link from 'next/link';
import { exigirAdmin, PAPEIS } from '@/lib/auth';
import { supabaseServidor } from '@/lib/supabase/servidor';

export const metadata = { title: 'Usuários — Administração' };

export default async function Usuarios({ searchParams }) {
  await exigirAdmin();
  const { q = '', papel = '', ativo = '' } = await searchParams;
  const supabase = await supabaseServidor();
  let consulta = supabase.from('perfis').select('*').order('email');
  if (PAPEIS[papel]) consulta = consulta.eq('papel', papel);
  if (ativo === 'sim' || ativo === 'nao') consulta = consulta.eq('ativo', ativo === 'sim');
  const termo = String(q).trim().replace(/[%,()]/g, '');
  if (termo) consulta = consulta.or(`email.ilike.%${termo}%,nome.ilike.%${termo}%,sobrenome.ilike.%${termo}%`);
  const { data: usuarios } = await consulta;
  return (
    <>
      <div className="page-heading d-flex flex-column flex-md-row justify-content-between align-items-md-end gap-3">
        <div><Link className="back-link" href="/administracao">← Administração</Link><span className="eyebrow">Administração</span><h1>Usuários</h1><p>Contas com acesso ao sistema.</p></div>
        <Link className="btn btn-primary" href="/administracao/usuarios/novo">+ Adicionar usuário</Link>
      </div>
      <section className="content-card filter-card mb-4">
        <form method="get" className="row g-3">
          <div className="col-md-5"><label className="form-label" htmlFor="q">Buscar</label><input id="q" name="q" className="form-control" defaultValue={q} placeholder="E-mail, nome ou sobrenome" /></div>
          <div className="col-md-3"><label className="form-label" htmlFor="papel">Perfil</label>
            <select id="papel" name="papel" className="form-select" defaultValue={papel}>
              <option value="">Todos</option>
              {Object.entries(PAPEIS).map(([v, r]) => <option key={v} value={v}>{r}</option>)}
            </select>
          </div>
          <div className="col-md-2"><label className="form-label" htmlFor="ativo">Situação</label>
            <select id="ativo" name="ativo" className="form-select" defaultValue={ativo}>
              <option value="">Todas</option><option value="sim">Ativos</option><option value="nao">Inativos</option>
            </select>
          </div>
          <div className="col-md-2 d-flex align-items-end"><button className="btn btn-primary w-100" type="submit">Filtrar</button></div>
        </form>
      </section>
      <section className="content-card">
        {usuarios?.length ? (
          <div className="table-responsive">
            <table className="table align-middle app-table mb-0">
              <thead><tr><th>E-mail</th><th>Nome</th><th>Perfil</th><th>Situação</th><th></th></tr></thead>
              <tbody>
                {usuarios.map((u) => (
                  <tr key={u.id}>
                    <td><strong>{u.email}</strong></td>
                    <td>{`${u.nome} ${u.sobrenome}`.trim() || '—'}</td>
                    <td>{PAPEIS[u.papel]}</td>
                    <td>{u.ativo ? <span className="status-badge status-impresso">Ativo</span> : <span className="status-badge status-inativo">Inativo</span>}</td>
                    <td className="text-end"><Link className="btn btn-sm btn-outline-secondary" href={`/administracao/usuarios/${u.id}`}>Editar</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state compact"><div>👤</div><h3>Nenhum usuário encontrado</h3><p>Altere a busca ou cadastre um novo usuário.</p></div>
        )}
      </section>
    </>
  );
}
