import Link from 'next/link';
import { exigirAdmin } from '@/lib/auth';
import { supabaseServidor } from '@/lib/supabase/servidor';
import { salvarDisciplina } from '@/app/acoes/admin';
import FormServidor from '@/components/FormServidor';
import CamposDisciplina from '@/components/CamposDisciplina';

export const metadata = { title: 'Adicionar disciplina — Administração' };

export default async function NovaDisciplina() {
  await exigirAdmin();
  const supabase = await supabaseServidor();
  const { data: cursos } = await supabase.from('cursos').select('id, nome, sigla').order('nome');
  return (
    <>
      <div className="page-heading"><Link className="back-link" href="/administracao/disciplinas">← Disciplinas</Link><span className="eyebrow">Administração</span><h1>Adicionar disciplina</h1></div>
      <section className="content-card form-card">
        <FormServidor acao={salvarDisciplina.bind(null, null)}>
          <CamposDisciplina cursos={cursos || []} />
          <div className="form-actions"><Link className="btn btn-light" href="/administracao/disciplinas">Cancelar</Link><button className="btn btn-primary" type="submit">Adicionar disciplina</button></div>
        </FormServidor>
      </section>
    </>
  );
}
