import { supabaseServidor, supabaseAdmin } from '@/lib/supabase/servidor';
import { usuarioAtual } from '@/lib/auth';
import { BUCKET_PDFS } from '@/lib/supabase/config';

// Libera o PDF só para o dono ou a equipe, com um link temporário (60 s).
export async function GET(request, { params }) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) return new Response('Arquivo não encontrado.', { status: 404 });
  if (!(await usuarioAtual())) return Response.redirect(new URL('/entrar', request.url));
  const supabase = await supabaseServidor();
  const { data: s } = await supabase.from('solicitacoes').select('arquivo_path').eq('id', Number(id)).maybeSingle();
  if (!s) return new Response('Arquivo não encontrado.', { status: 404 });
  const { data, error } = await supabaseAdmin().storage.from(BUCKET_PDFS).createSignedUrl(s.arquivo_path, 60);
  if (error || !data?.signedUrl) return new Response('Arquivo não encontrado.', { status: 404 });
  return new Response(null, { status: 302, headers: { Location: data.signedUrl, 'Cache-Control': 'no-store' } });
}
