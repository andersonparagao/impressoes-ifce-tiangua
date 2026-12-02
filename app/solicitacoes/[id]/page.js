import Link from 'next/link';
import { exigirUsuario } from '@/lib/auth';
import { solicitacaoVisivel } from '@/lib/consultas';
import { dataHoraExtenso, nomeDocente, nomeFuncionario, plural, protocolo } from '@/lib/formato';
import { marcarImpresso } from '@/app/acoes/solicitacoes';
import FormServidor from '@/components/FormServidor';
import StatusBadge from '@/components/StatusBadge';

export async function generateMetadata({ params }) {
  return { title: `Solicitação ${(await params).id}` };
}

export default async function DetalheSolicitacao({ params }) {
  const { id } = await params;
  const usuario = await exigirUsuario();
  const s = await solicitacaoVisivel(id);
  const aguardando = s.status === 'AGUARDANDO';
  return (
    <>
      <div className="page-heading d-flex flex-column flex-md-row justify-content-between align-items-md-end gap-3">
        <div>
          <Link className="back-link" href={usuario.podeOperar ? '/operacao' : '/solicitacoes'}>← Voltar</Link>
          <span className="eyebrow">Detalhes da solicitação</span>
          <h1>{protocolo(s)}</h1>
          <p>Criada em {dataHoraExtenso(s.criado_em)}.</p>
        </div>
        <StatusBadge status={s.status} grande />
      </div>
      <div className="row g-4">
        <div className="col-lg-8">
          <section className="content-card p-4 p-lg-5">
            <div className="detail-grid">
              <div><span>Docente</span><strong>{nomeDocente(s)}</strong><small>{s.docente_email}</small></div>
              <div><span>Curso</span><strong>{s.curso_nome}</strong></div>
              <div><span>Disciplina</span><strong>{s.disciplina_nome}</strong></div>
              <div><span>Quantidade</span><strong>{s.quantidade_copias} cópia{plural(s.quantidade_copias)}</strong></div>
              <div><span>Modo</span><strong>{s.frente_verso ? 'Frente e verso' : 'Somente frente'}</strong></div>
              <div><span>Documento</span><strong>{s.numero_paginas} página{plural(s.numero_paginas)}</strong></div>
            </div>
            <div className="calculation-box">
              <div><span>Total de páginas</span><strong>{s.total_paginas}</strong></div>
              <div><span>Estimativa de folhas</span><strong>{s.total_folhas}</strong></div>
            </div>
            {s.impresso_em && (
              <div className="audit-box">
                <strong>Impressão registrada</strong>
                <p>{dataHoraExtenso(s.impresso_em)} por {nomeFuncionario(s)}.</p>
              </div>
            )}
          </section>
        </div>
        <div className="col-lg-4">
          <section className="content-card action-card">
            <h3>Arquivo para impressão</h3>
            <p>O PDF é protegido e somente usuários autorizados podem acessá-lo.</p>
            <a className="btn btn-primary w-100" target="_blank" rel="noopener" href={`/solicitacoes/${s.id}/arquivo`}>Visualizar PDF</a>
            {usuario.podeOperar && aguardando && (
              <FormServidor acao={marcarImpresso.bind(null, s.id, 'detalhe')} className="mt-3" confirmar="Confirma que esta solicitação foi impressa?">
                <button className="btn btn-success w-100" type="submit">Marcar como impresso</button>
              </FormServidor>
            )}
            {!usuario.podeOperar && aguardando && (
              <>
                <hr />
                <div className="d-grid gap-2">
                  <Link className="btn btn-outline-secondary" href={`/solicitacoes/${s.id}/editar`}>Editar solicitação</Link>
                  <Link className="btn btn-outline-danger" href={`/solicitacoes/${s.id}/excluir`}>Excluir solicitação</Link>
                </div>
              </>
            )}
          </section>
        </div>
      </div>
    </>
  );
}
