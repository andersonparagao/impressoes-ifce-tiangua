import Link from 'next/link';
import { exigirEquipe } from '@/lib/auth';
import { supabaseServidor } from '@/lib/supabase/servidor';
import { data, dataHora, hojeLocal, hora, nomeDocente, plural, protocolo } from '@/lib/formato';
import { marcarImpresso } from '@/app/acoes/solicitacoes';
import FormServidor from '@/components/FormServidor';
import Atualizador from '@/components/Atualizador';

export const metadata = { title: 'Fila de impressão' };

export default async function FilaImpressao() {
  await exigirEquipe();
  const supabase = await supabaseServidor();
  const [{ data: pendentes }, { data: hoje }, { data: recentes }] = await Promise.all([
    supabase.from('vw_solicitacoes').select('*').eq('status', 'AGUARDANDO').order('criado_em', { ascending: true }),
    supabase.from('vw_solicitacoes').select('total_paginas, total_folhas').eq('status', 'IMPRESSO').eq('impresso_data', hojeLocal()),
    supabase.from('vw_solicitacoes').select('*').eq('status', 'IMPRESSO').order('impresso_em', { ascending: false }).limit(8),
  ]);
  const fila = pendentes || [];
  const impressasHoje = hoje || [];
  const paginasHoje = impressasHoje.reduce((t, s) => t + s.total_paginas, 0);
  const folhasHoje = impressasHoje.reduce((t, s) => t + s.total_folhas, 0);

  return (
    <>
      <Atualizador />
      <div className="page-heading d-flex flex-column flex-md-row justify-content-between align-items-md-end gap-3">
        <div>
          <span className="eyebrow">Central de impressão</span>
          <h1>Fila de solicitações</h1>
          <p>As solicitações mais antigas aparecem primeiro. Atualização automática a cada 60 segundos.</p>
        </div>
        <Link className="btn btn-outline-primary" href="/relatorios">Ver relatórios</Link>
      </div>
      <div className="row g-3 mb-4">
        <div className="col-6 col-lg-3"><div className="metric-card accent-warning"><span>Pendentes</span><strong>{fila.length}</strong><small>aguardando impressão</small></div></div>
        <div className="col-6 col-lg-3"><div className="metric-card accent-success"><span>Concluídas hoje</span><strong>{impressasHoje.length}</strong><small>solicitações</small></div></div>
        <div className="col-6 col-lg-3"><div className="metric-card accent-primary"><span>Páginas hoje</span><strong>{paginasHoje}</strong><small>páginas impressas</small></div></div>
        <div className="col-6 col-lg-3"><div className="metric-card accent-info"><span>Folhas hoje</span><strong>{folhasHoje}</strong><small>estimativa utilizada</small></div></div>
      </div>

      <section className="content-card mb-4">
        <div className="card-heading">
          <div><h2>Pendentes</h2><p>{fila.length} ite{fila.length === 1 ? 'm' : 'ns'} na fila.</p></div>
          <Atualizador comBotao />
        </div>
        {fila.length ? (
          <div className="table-responsive">
            <table className="table align-middle app-table mb-0">
              <thead><tr><th>Recebida</th><th>Docente</th><th>Curso / disciplina</th><th>Impressão</th><th>Arquivo</th><th></th></tr></thead>
              <tbody>
                {fila.map((item) => (
                  <tr key={item.id}>
                    <td><strong>{data(item.criado_em)}</strong><small>{hora(item.criado_em)} · {protocolo(item)}</small></td>
                    <td>{nomeDocente(item)}<small>{item.docente_email}</small></td>
                    <td>{item.disciplina_nome}<small>{item.curso_sigla || item.curso_nome}</small></td>
                    <td>
                      <strong>{item.quantidade_copias} cópia{plural(item.quantidade_copias)}</strong>
                      <small>{item.numero_paginas} pág./cópia · {item.frente_verso ? 'duplex' : 'só frente'}</small>
                      <small>{item.total_paginas} páginas · {item.total_folhas} folhas</small>
                    </td>
                    <td><a className="btn btn-sm btn-outline-primary" target="_blank" rel="noopener" href={`/solicitacoes/${item.id}/arquivo`}>Abrir PDF</a></td>
                    <td>
                      <FormServidor acao={marcarImpresso.bind(null, item.id, 'fila')} confirmar={`Confirma a impressão de ${protocolo(item)}?`}>
                        <button className="btn btn-sm btn-success" type="submit">Marcar impresso</button>
                      </FormServidor>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state compact"><div>✓</div><h3>Fila em dia</h3><p>Não há solicitações aguardando impressão.</p></div>
        )}
      </section>

      {recentes?.length > 0 && (
        <section className="content-card">
          <div className="card-heading"><div><h2>Concluídas recentemente</h2><p>Últimos registros de impressão.</p></div></div>
          <div className="table-responsive">
            <table className="table align-middle app-table mb-0">
              <thead><tr><th>Protocolo</th><th>Docente</th><th>Disciplina</th><th>Concluída em</th><th></th></tr></thead>
              <tbody>
                {recentes.map((item) => (
                  <tr key={item.id}>
                    <td><strong>{protocolo(item)}</strong></td>
                    <td>{nomeDocente(item)}</td>
                    <td>{item.disciplina_nome}</td>
                    <td>{dataHora(item.impresso_em)}</td>
                    <td className="text-end"><Link className="btn btn-sm btn-outline-secondary" href={`/solicitacoes/${item.id}`}>Detalhes</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </>
  );
}
