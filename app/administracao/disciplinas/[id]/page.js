import Link from 'next/link';
import { notFound } from 'next/navigation';
import { exigirAdmin } from '@/lib/auth';
import { supabaseServidor } from '@/lib/supabase/servidor';
import { excluirDisciplina, salvarDisciplina } from '@/app/acoes/admin';
import FormServidor from '@/components/FormServidor';
import CamposDisciplina from '@/components/CamposDisciplina';

export const metadata = { title: 'Editar disciplina — Administração' };

export default async function EditarDisciplina({ params }) {
  await exigirAdmin();
  const { id } = await params;
  if (!/^\d+$/.test(id)) notFound();
  const supabase = await supabaseServidor();
  const [{ data: disciplina }, { data: cursos }, { data: vinculos }] = await Promise.all([
    supabase.from('disciplinas').select('*').eq('id', Number(id)).maybeSingle(),
    supabase.from('cursos').select('id, nome, sigla').order('nome'),
    supabase.from('disciplina_cursos').select('curso_id').eq('disciplina_id', Number(id)),
  ]);
  if (!disciplina) notFound();
  return (
    <>
      <div className="page-heading"><Link className="back-link" href="/administracao/disciplinas">← Disciplinas</Link><span className="eyebrow">Administração</span><h1>{disciplina.nome}</h1></div>
      <div className="row g-4">
        <div className="col-lg-8">
          <section className="content-card form-card">
            <FormServidor acao={salvarDisciplina.bind(null, disciplina.id)}>
              <CamposDisciplina disciplina={disciplina} cursos={cursos || []} selecionados={(vinculos || []).map((v) => v.curso_id)} />
              <div className="form-actions"><Link className="btn btn-light" href="/administracao/disciplinas">Cancelar</Link><button className="btn btn-primary" type="submit">Salvar alterações</button></div>
            </FormServidor>
          </section>
        </div>
        <div className="col-lg-4">
          <section className="content-card action-card">
            <h3>Excluir disciplina</h3>
            <p>Só é possível excluir disciplinas sem solicitações. Para manter o histórico, desative a disciplina.</p>
            <FormServidor acao={excluirDisciplina.bind(null, disciplina.id)} confirmar={`Excluir a disciplina “${disciplina.nome}”?`}>
              <button className="btn btn-outline-danger w-100" type="submit">Excluir disciplina</button>
            </FormServidor>
          </section>
        </div>
      </div>
    </>
  );
}
