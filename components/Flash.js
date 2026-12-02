'use client';
import { useEffect, useState } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';

const TIPOS = { ok: 'success', erro: 'danger', info: 'info' };

export default function Flash({ fixo }) {
  const params = useSearchParams();
  const caminho = usePathname();
  const [mensagens, setMensagens] = useState([]);

  useEffect(() => {
    setMensagens([]);
  }, [caminho]);

  useEffect(() => {
    const encontradas = Object.keys(TIPOS)
      .filter((chave) => params.get(chave))
      .map((chave) => ({ tipo: TIPOS[chave], texto: params.get(chave) }));
    if (!encontradas.length) return;
    setMensagens(encontradas);
    const url = new URL(window.location.href);
    Object.keys(TIPOS).forEach((chave) => url.searchParams.delete(chave));
    window.history.replaceState(window.history.state, '', url.pathname + url.search);
  }, [params]);

  if (!mensagens.length) return null;
  return (
    <div className={`messages-wrap ${fixo ? 'position-fixed top-0 start-50 translate-middle-x mt-3' : ''}`}>
      {mensagens.map((m, i) => (
        <div key={i} className={`alert alert-${m.tipo} alert-dismissible fade show shadow-sm`} role="alert">
          {m.texto}
          <button type="button" className="btn-close" aria-label="Fechar" onClick={() => setMensagens((lista) => lista.filter((_, j) => j !== i))} />
        </div>
      ))}
    </div>
  );
}
