import { supabaseServidor } from '@/lib/supabase/servidor';

export async function GET(request) {
  const curso = new URL(request.url).searchParams.get('curso');
  if (!curso || !/^\d+$/.test(curso)) return Response.json({ disciplinas: [] });
  const supabase = await supabaseServidor();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return Response.json({ disciplinas: [] }, { status: 401 });
  const { data } = await supabase
    .from('disciplinas')
    .select('id, nome, disciplina_cursos!inner(curso_id)')
    .eq('ativo', true)
    .eq('disciplina_cursos.curso_id', Number(curso))
    .order('nome');
  return Response.json({ disciplinas: (data || []).map(({ id, nome }) => ({ id, nome })) });
}
