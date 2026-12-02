import { notFound } from 'next/navigation';
import { supabaseServidor } from '@/lib/supabase/servidor';

// Busca uma solicitação visível para o usuário (o RLS limita o docente às próprias).
export async function solicitacaoVisivel(id) {
  if (!/^\d+$/.test(String(id))) notFound();
  const supabase = await supabaseServidor();
  const { data } = await supabase.from('vw_solicitacoes').select('*').eq('id', Number(id)).maybeSingle();
  if (!data) notFound();
  return data;
}

export async function cursosAtivos() {
  const supabase = await supabaseServidor();
  const { data } = await supabase.from('cursos').select('id, nome, sigla').eq('ativo', true).order('nome');
  return data || [];
}
