import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { exigirUsuario } from '@/lib/auth';
import { cursosAtivos, solicitacaoVisivel } from '@/lib/consultas';
import { comMensagem } from '@/lib/mensagens';
import { protocolo } from '@/lib/formato';
import { editarSolicitacao } from '@/app/acoes/solicitacoes';
import FormSolicitacao from '@/components/FormSolicitacao';
import DicasEnvio from '@/components/DicasEnvio';

export async function generateMetadata({ params }) {
  return { title: `Editar solicitação ${(await params).id}` };
}

export default async function EditarSolicitacao({ params }) {
  const { id } = await params;
  const usuario = await exigirUsuario();
  const s = await solicitacaoVisivel(id);
  if (s.docente_id !== usuario.id) notFound();
  if (s.status !== 'AGUARDANDO') {
    redirect(comMensagem(`/solicitacoes/${s.id}`, 'erro', 'Uma solicitação já impressa não pode ser editada.'));
  }
  const cursos = await cursosAtivos();
  const titulo = `Editar ${protocolo(s)}`;
  return (
    <>
      <div className="page-heading">
        <Link className="back-link" href={`/solicitacoes/${s.id}`}>← Voltar</Link>
        <span className="eyebrow">Solicitação de impressão</span>
        <h1>{titulo}</h1>
        <p>Informe os dados abaixo. O número de páginas será identificado automaticamente.</p>
      </div>
      <div className="row g-4">
        <div className="col-lg-8">
          <section className="content-card form-card">
            <FormSolicitacao
              acao={editarSolicitacao.bind(null, s.id)}
              cursos={cursos}
              inicial={s}
              usuarioId={usuario.id}
              botao="Salvar alterações"
              cancelarHref={`/solicitacoes/${s.id}`}
              arquivoAtualHref={`/solicitacoes/${s.id}/arquivo`}
            />
          </section>
        </div>
        <div className="col-lg-4"><DicasEnvio /></div>
      </div>
    </>
  );
}
