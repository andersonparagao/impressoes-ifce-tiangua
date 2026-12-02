export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
export const SUPABASE_CHAVE_PUBLICA =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
export const configurado = Boolean(SUPABASE_URL && SUPABASE_CHAVE_PUBLICA);
export const BUCKET_PDFS = 'solicitacoes';
