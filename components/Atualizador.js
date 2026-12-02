'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

// Atualiza a fila a cada 60 segundos sem recarregar a página inteira.
export default function Atualizador({ segundos = 60, comBotao = false }) {
  const router = useRouter();
  useEffect(() => {
    const t = setInterval(() => router.refresh(), segundos * 1000);
    return () => clearInterval(t);
  }, [router, segundos]);
  if (!comBotao) return null;
  return (
    <button className="btn btn-sm btn-light" type="button" onClick={() => router.refresh()}>Atualizar agora</button>
  );
}
