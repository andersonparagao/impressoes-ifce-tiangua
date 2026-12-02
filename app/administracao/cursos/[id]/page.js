import Link from 'next/link';
import { notFound } from 'next/navigation';
import { exigirAdmin } from '@/lib/auth';
import { supabaseServidor } from '@/lib/supabase/servidor';
import { excluirCurso, salvarCurso } from '@/app/acoes/admin';
import FormServidor from '@/components/FormServidor';
import CamposCurso from '@/components/CamposCurso';

export const metadata = { title: 'Editar curso — Administração' };

export default async function EditarCurso({ params }) {
  await exigirAdmin();
  const { id } = await params;
  if (!/^\d+$/.test(id)) notFound();
  const supabase = await supabaseServidor();
  const { data: curso } = await supabase.from('cursos').select('*').eq('id', Number(id)).maybeSingle();
  if (!curso) notFound();
  return (
    <>
      <div className="page-heading"><Link className="back-link" href="/administracao/cursos">← Cursos</Link><span className="eyebrow">Administração</span><h1>{curso.nome}</h1></div>
      <div className="row g-4">
        <div className="col-lg-8">
          <section className="content-card form-card">
            <FormServidor acao={salvarCurso.bind(null, curso.id)}>
              <CamposCurso curso={curso} />
              <div className="form-actions"><Link className="btn btn-light" href="/administracao/cursos">Cancelar</Link><button className="btn btn-primary" type="submit">Salvar alterações</button></div>
            </FormServidor>
          </section>
        </div>
        <div className="col-lg-4">
          <section className="content-card action-card">
            <h3>Excluir curso</h3>
            <p>Só é possível excluir cursos sem solicitações. Para manter o histórico, desative o curso.</p>
            <FormServidor acao={excluirCurso.bind(null, curso.id)} confirmar={`Excluir o curso “${curso.nome}”?`}>
              <button className="btn btn-outline-danger w-100" type="submit">Excluir curso</button>
            </FormServidor>
          </section>
        </div>
      </div>
    </>
  );
}
