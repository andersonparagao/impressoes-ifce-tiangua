import Link from 'next/link';
import { exigirUsuario } from '@/lib/auth';
import { supabaseServidor } from '@/lib/supabase/servidor';
import { data, hora, plural, protocolo } from '@/lib/formato';
import StatusBadge from '@/components/StatusBadge';

export const metadata = { title: 'Histórico de solicitações' };

export default async function ListaSolicitacoes({ searchParams }) {
  const usuario = await exigirUsuario();
  const { status = '' } = await searchParams;
  const supabase = await supabaseServidor();
  let consulta = supabase.from('vw_solicitacoes').select('*').eq('docente_id', usuario.id).order('criado_em', { ascending: false });
  if (status === 'AGUARDANDO' || status === 'IMPRESSO') consulta = consulta.eq('status', status);
  const { data: solicitacoes = [] } = await consulta;
  return (
    <>
      <div className="page-heading d-flex flex-column flex-md-row justify-content-between align-items-md-end gap-3">
        <div><span className="eyebrow">Histórico</span><h1>Minhas solicitações</h1><p>Consulte o andamento e os registros de impressão.</p></div>
        <Link href="/solicitacoes/nova" className="btn btn-primary">+ Nova solicitação</Link>
      </div>
      <div className="filter-tabs mb-3">
        <Link className={!status ? 'active' : ''} href="/solicitacoes">Todas</Link>
        <Link className={status === 'AGUARDANDO' ? 'active' : ''} href="/solicitacoes?status=AGUARDANDO">Aguardando</Link>
        <Link className={status === 'IMPRESSO' ? 'active' : ''} href="/solicitacoes?status=IMPRESSO">Impressas</Link>
      </div>
      <section className="content-card">
        {solicitacoes?.length ? (
          <div className="table-responsive">
            <table className="table align-middle app-table mb-0">
              <thead><tr><th>Protocolo</th><th>Curso / disciplina</th><th>Configuração</th><th>Enviada em</th><th>Status</th><th></th></tr></thead>
              <tbody>
                {solicitacoes.map((item) => (
                  <tr key={item.id}>
                    <td><strong>{protocolo(item)}</strong></td>
                    <td>{item.disciplina_nome}<small>{item.curso_nome}</small></td>
                    <td>
                      {item.quantidade_copias} cópia{plural(item.quantidade_copias)} · {item.frente_verso ? 'Frente e verso' : 'Só frente'}
                      <small>{item.total_paginas} páginas · {item.total_folhas} folhas</small>
                    </td>
                    <td>{data(item.criado_em)}<small>{hora(item.criado_em)}</small></td>
                    <td><StatusBadge status={item.status} /></td>
                    <td className="text-end"><Link href={`/solicitacoes/${item.id}`} className="btn btn-sm btn-outline-secondary">Detalhes</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state"><div>🔎</div><h3>Nenhum resultado</h3><p>Não há solicitações para este filtro.</p></div>
        )}
      </section>
    </>
  );
}
