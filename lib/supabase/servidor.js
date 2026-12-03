import { createServerClient } from '@supabase/ssr';
import { createClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';
import { SUPABASE_URL, SUPABASE_CHAVE_PUBLICA } from './config';

// Cliente com a sessão do usuário: todas as leituras passam pelo RLS do banco.
export async function supabaseServidor() {
  const cookieStore = await cookies();
  return createServerClient(SUPABASE_URL, SUPABASE_CHAVE_PUBLICA, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(lista) {
        try {
          lista.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Chamado a partir de um Server Component: o middleware renova a sessão.
        }
      },
    },
  });
}

// Cliente administrativo (chave secreta): usado só no servidor, depois de conferir permissões.
export function supabaseAdmin() {
  const chave = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!chave || !(chave.startsWith('sb_secret_') || chave.startsWith('eyJ'))) {
    throw new Error('A variável SUPABASE_SECRET_KEY não está configurada corretamente no Vercel.');
  }
  return createClient(SUPABASE_URL, chave, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
