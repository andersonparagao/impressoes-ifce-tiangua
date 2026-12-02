import Link from 'next/link';
import { redirect } from 'next/navigation';
import { exigirUsuario } from '@/lib/auth';
import { supabaseServidor } from '@/lib/supabase/servidor';
import { dataHora, protocolo } from '@/lib/formato';
import StatusBadge from '@/components/StatusBadge';

export const metadata = { title: 'Painel do docente' };

export default async function PainelDocente({ searchParams }) {
  const usuario = await exigirUsuario();
  if (usuario.podeOperar) {
    const params = new URLSearchParams(await searchParams).toString();
    redirect(`/operacao${params ? `?${params}` : ''}`);
  }
  const supabase = await supabaseServidor();
  const { data: todas = [] } = await supabase
    .from('vw_solicitacoes')
    .select('id, criado_em, status, total_paginas, disciplina_nome, curso_nome, curso_sigla')
    .eq('docente_id', usuario.id)
    .order('criado_em', { ascending: false });
  const lista = todas || [];
  const impressas = lista.filter((s) => s.status === 'IMPRESSO');
  const totalPaginas = impressas.reduce((soma, s) => soma + s.total_paginas, 0);
  const ultimas = lista.slice(0, 6);
  return (
    <>
      <div className="page-heading d-flex flex-column flex-md-row justify-content-between align-items-md-end gap-3">
        <div>
          <span className="eyebrow">Painel do docente</span>
          <h1>Olá, {usuario.nome || usuario.nomeExibicao}!</h1>
          <p>Acompanhe suas solicitações e envie novos materiais para impressão.</p>
        </div>
        <Link href="/solicitacoes/nova" className="btn btn-primary btn-lg">+ Nova solicitação</Link>
      </div>
      <div className="row g-3 mb-4">
        <div className="col-6 col-lg-3"><div className="metric-card accent-warning"><span>Aguardando</span><strong>{lista.length - impressas.length}</strong><small>na fila de impressão</small></div></div>
        <div className="col-6 col-lg-3"><div className="metric-card accent-success"><span>Impressas</span><strong>{impressas.length}</strong><small>solicitações concluídas</small></div></div>
        <div className="col-6 col-lg-3"><div className="metric-card accent-primary"><span>Total</span><strong>{lista.length}</strong><small>solicitações enviadas</small></div></div>
        <div className="col-6 col-lg-3"><div className="metric-card accent-info"><span>Páginas</span><strong>{totalPaginas}</strong><small>já impressas</small></div></div>
      </div>
      <section className="content-card">
        <div className="card-heading">
          <div><h2>Solicitações recentes</h2><p>Últimas movimentações da sua conta.</p></div>
          <Link href="/solicitacoes">Ver histórico completo →</Link>
        </div>
        {ultimas.length ? (
          <div className="table-responsive">
            <table className="table align-middle app-table mb-0">
              <thead><tr><th>Protocolo</th><th>Disciplina</th><th>Enviada em</th><th>Páginas</th><th>Status</th><th></th></tr></thead>
              <tbody>
                {ultimas.map((item) => (
                  <tr key={item.id}>
                    <td><strong>{protocolo(item)}</strong></td>
                    <td>{item.disciplina_nome}<small>{item.curso_sigla || item.curso_nome}</small></td>
                    <td>{dataHora(item.criado_em)}</td>
                    <td>{item.total_paginas}</td>
                    <td><StatusBadge status={item.status} /></td>
                    <td className="text-end"><Link className="btn btn-sm btn-outline-secondary" href={`/solicitacoes/${item.id}`}>Detalhes</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state"><div>📄</div><h3>Nenhuma solicitação ainda</h3><p>Envie seu primeiro arquivo PDF para começar.</p><Link className="btn btn-primary" href="/solicitacoes/nova">Criar solicitação</Link></div>
        )}
      </section>
    </>
  );
}
