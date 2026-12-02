import Link from 'next/link';

export default function NaoEncontrado() {
  return (
    <div className="confirm-page container-xl">
      <section className="content-card confirm-card">
        <div className="danger-icon">?</div>
        <span className="eyebrow">Erro 404</span>
        <h1>Página não encontrada</h1>
        <p>O endereço não existe ou você não tem acesso a este conteúdo.</p>
        <Link className="btn btn-primary" href="/">Ir para o início</Link>
      </section>
    </div>
  );
}
