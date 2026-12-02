import Link from 'next/link';
import { sair } from '@/app/acoes/auth';
import { truncar } from '@/lib/formato';

export default function Navbar({ usuario }) {
  return (
    <nav className="navbar navbar-expand-lg navbar-dark app-navbar sticky-top">
      <div className="container-xl">
        <Link className="navbar-brand d-flex align-items-center gap-2" href="/">
          <img className="ifce-navbar-logo" src="/img/logo-vertical-branco.png" alt="Logomarca do IFCE Campus Tianguá" />
          <span className="navbar-system-title">
            <strong>Sistema de Impressões</strong>
            <small>IFCE Campus Tianguá</small>
          </span>
        </Link>
        <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#menuPrincipal" aria-label="Abrir menu">
          <span className="navbar-toggler-icon" />
        </button>
        <div className="collapse navbar-collapse" id="menuPrincipal">
          <ul className="navbar-nav ms-auto align-items-lg-center gap-lg-1">
            {usuario.podeOperar ? (
              <>
                <li className="nav-item"><Link className="nav-link" href="/operacao">Fila de impressão</Link></li>
                <li className="nav-item"><Link className="nav-link" href="/relatorios">Relatórios</Link></li>
                {usuario.ehAdmin && (
                  <li className="nav-item"><Link className="nav-link" href="/administracao">Administração</Link></li>
                )}
              </>
            ) : (
              <>
                <li className="nav-item"><Link className="nav-link" href="/painel">Painel</Link></li>
                <li className="nav-item"><Link className="nav-link" href="/solicitacoes">Histórico</Link></li>
                <li className="nav-item"><Link className="btn btn-light btn-sm ms-lg-2" href="/solicitacoes/nova">+ Nova solicitação</Link></li>
              </>
            )}
            <li className="nav-item dropdown ms-lg-2">
              <button className="btn user-menu dropdown-toggle" data-bs-toggle="dropdown" aria-expanded="false">
                {truncar(usuario.nomeExibicao, 28)}
              </button>
              <ul className="dropdown-menu dropdown-menu-end shadow-sm">
                <li><span className="dropdown-item-text small text-muted">{usuario.papelExibicao}</span></li>
                <li><hr className="dropdown-divider" /></li>
                <li><Link className="dropdown-item" href="/conta/senha">Alterar senha</Link></li>
                <li>
                  <form action={sair}>
                    <button className="dropdown-item" type="submit">Sair</button>
                  </form>
                </li>
              </ul>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
}
