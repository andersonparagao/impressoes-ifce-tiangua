import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { exigirUsuario } from '@/lib/auth';
import { solicitacaoVisivel } from '@/lib/consultas';
import { comMensagem } from '@/lib/mensagens';
import { protocolo } from '@/lib/formato';
import { excluirSolicitacao } from '@/app/acoes/solicitacoes';
import FormServidor from '@/components/FormServidor';

export async function generateMetadata({ params }) {
  return { title: `Excluir solicitação ${(await params).id}` };
}

export default async function ConfirmarExclusao({ params }) {
  const { id } = await params;
  const usuario = await exigirUsuario();
  const s = await solicitacaoVisivel(id);
  if (s.docente_id !== usuario.id) notFound();
  if (s.status !== 'AGUARDANDO') {
    redirect(comMensagem(`/solicitacoes/${s.id}`, 'erro', 'Uma solicitação já impressa não pode ser excluída.'));
  }
  return (
    <div className="confirm-page">
      <section className="content-card confirm-card">
        <div className="danger-icon">!</div>
        <span className="eyebrow">Confirmação</span>
        <h1>Excluir solicitação?</h1>
        <p>A solicitação <strong>{protocolo(s)}</strong> e o respectivo arquivo PDF serão removidos. Esta ação não poderá ser desfeita.</p>
        <div className="confirm-summary"><span>{s.disciplina_nome}</span><span>{s.quantidade_copias} cópias</span></div>
        <FormServidor acao={excluirSolicitacao.bind(null, s.id)}>
          <div className="d-flex justify-content-center gap-2">
            <Link className="btn btn-light" href={`/solicitacoes/${s.id}`}>Voltar</Link>
            <button className="btn btn-danger" type="submit">Sim, excluir</button>
          </div>
        </FormServidor>
      </section>
    </div>
  );
}
