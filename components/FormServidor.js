'use client';
import { useState, useTransition } from 'react';

// Envia o formulário para uma Server Action sem apagar o que foi digitado quando há erro.
export default function FormServidor({ acao, children, className, confirmar, id }) {
  const [erro, setErro] = useState(null);
  const [pendente, iniciar] = useTransition();

  function enviar(evento) {
    evento.preventDefault();
    if (confirmar && !window.confirm(confirmar)) return;
    const dados = new FormData(evento.currentTarget);
    iniciar(async () => {
      const resultado = await acao(dados);
      setErro(resultado?.erro || null);
    });
  }

  const erros = Array.isArray(erro) ? erro : erro ? [erro] : [];
  return (
    <form onSubmit={enviar} className={className} id={id} noValidate>
      {erros.length > 0 && (
        <div className="alert alert-danger py-2 small">
          {erros.length === 1 ? erros[0] : <ul className="mb-0 ps-3">{erros.map((e) => <li key={e}>{e}</li>)}</ul>}
        </div>
      )}
      <fieldset disabled={pendente} style={{ display: 'contents' }}>{children}</fieldset>
    </form>
  );
}
