import { NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { SUPABASE_URL, SUPABASE_CHAVE_PUBLICA, configurado } from '@/lib/supabase/config';

const PUBLICAS = ['/entrar', '/configuracao-inicial', '/configuracao-pendente'];

export async function middleware(request) {
  const caminho = request.nextUrl.pathname;
  const publica = PUBLICAS.some((p) => caminho === p || caminho.startsWith(`${p}/`));

  if (!configurado) {
    if (caminho === '/configuracao-pendente') return NextResponse.next();
    return NextResponse.redirect(new URL('/configuracao-pendente', request.url));
  }

  let resposta = NextResponse.next({ request });
  const supabase = createServerClient(SUPABASE_URL, SUPABASE_CHAVE_PUBLICA, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(lista) {
        lista.forEach(({ name, value }) => request.cookies.set(name, value));
        resposta = NextResponse.next({ request });
        lista.forEach(({ name, value, options }) => resposta.cookies.set(name, value, options));
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user && !publica) {
    const url = request.nextUrl.clone();
    url.pathname = '/entrar';
    url.search = '';
    if (caminho !== '/') url.searchParams.set('next', caminho + request.nextUrl.search);
    return NextResponse.redirect(url);
  }
  return resposta;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|img/|.*\\.(?:png|jpg|jpeg|svg|webp|ico|css|js)$).*)'],
};
