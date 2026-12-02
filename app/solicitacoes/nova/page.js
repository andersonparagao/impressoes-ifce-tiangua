import Link from 'next/link';
import { redirect } from 'next/navigation';
import { exigirUsuario } from '@/lib/auth';
import { cursosAtivos } from '@/lib/consultas';
import { comMensagem } from '@/lib/mensagens';
import { criarSolicitacao } from '@/app/acoes/solicitacoes';
import FormSolicitacao from '@/components/FormSolicitacao';
import DicasEnvio from '@/components/DicasEnvio';

export const metadata = { title: 'Nova solicitação' };

export default async function NovaSolicitacao() {
  const usuario = await exigirUsuario();
  if (usuario.papel !== 'DOCENTE') {
    redirect(comMensagem('/operacao', 'info', 'A criação de solicitações é destinada ao perfil Docente.'));
  }
  const cursos = await cursosAtivos();
  return (
    <>
      <div className="page-heading">
        <Link className="back-link" href="/painel">← Voltar</Link>
        <span className="eyebrow">Solicitação de impressão</span>
        <h1>Nova solicitação</h1>
        <p>Informe os dados abaixo. O número de páginas será identificado automaticamente.</p>
      </div>
      <div className="row g-4">
        <div className="col-lg-8">
          <section className="content-card form-card">
            <FormSolicitacao acao={criarSolicitacao} cursos={cursos} usuarioId={usuario.id} botao="Enviar solicitação" cancelarHref="/painel" />
          </section>
        </div>
        <div className="col-lg-4"><DicasEnvio /></div>
      </div>
    </>
  );
}
