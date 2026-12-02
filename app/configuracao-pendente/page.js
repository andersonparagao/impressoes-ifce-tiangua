export const metadata = { title: 'Configuração pendente — IFCE Impressões' };

export default function ConfiguracaoPendente() {
  return (
    <div className="confirm-page container-xl">
      <section className="content-card confirm-card">
        <div className="danger-icon">!</div>
        <span className="eyebrow">Configuração</span>
        <h1>Faltam as variáveis do Supabase</h1>
        <p>
          Defina <code>NEXT_PUBLIC_SUPABASE_URL</code>, <code>NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code> e{' '}
          <code>SUPABASE_SECRET_KEY</code> nas configurações do projeto no Vercel e publique novamente.
        </p>
      </section>
    </div>
  );
}
