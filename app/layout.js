import 'bootstrap/dist/css/bootstrap.min.css';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import '@fontsource/inter/800.css';
import './globals.css';
import { Suspense } from 'react';
import { usuarioAtual } from '@/lib/auth';
import { configurado } from '@/lib/supabase/config';
import Navbar from '@/components/Navbar';
import Rodape from '@/components/Rodape';
import Flash from '@/components/Flash';
import BootstrapJS from '@/components/BootstrapJS';

export const metadata = {
  title: { default: 'IFCE Impressões', template: '%s' },
  description: 'Sistema de Impressões — IFCE Campus Tianguá',
};

export default async function RootLayout({ children }) {
  const usuario = configurado ? await usuarioAtual() : null;
  return (
    <html lang="pt-BR">
      <body className={usuario ? 'authenticated' : 'guest'}>
        {usuario && <Navbar usuario={usuario} />}
        <main className={usuario ? 'container-xl py-4 py-lg-5' : ''}>
          <Suspense fallback={null}>
            <Flash fixo={!usuario} />
          </Suspense>
          {children}
        </main>
        <Rodape />
        <BootstrapJS />
      </body>
    </html>
  );
}
