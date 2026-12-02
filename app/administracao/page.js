import Link from 'next/link';
import { exigirAdmin } from '@/lib/auth';

export const metadata = { title: 'Administração — IFCE Impressões' };

const ITENS = [
  { href: '/administracao/usuarios', titulo: 'Usuários', texto: 'Cadastre docentes, funcionários e administradores, troque senhas e desative contas.' },
  { href: '/administracao/cursos', titulo: 'Cursos', texto: 'Cursos disponíveis para as solicitações.' },
  { href: '/administracao/disciplinas', titulo: 'Disciplinas', texto: 'Disciplinas e os cursos em que aparecem.' },
  { href: '/relatorios?status=', titulo: 'Solicitações', texto: 'Consulte todas as solicitações com filtros e exportação CSV.' },
];

export default async function Administracao() {
  await exigirAdmin();
  return (
    <>
      <div className="page-heading"><span className="eyebrow">Administração</span><h1>Cadastros e controle</h1><p>Gerencie usuários, cursos e disciplinas do sistema.</p></div>
      <div className="row g-3 admin-links">
        {ITENS.map((i) => (
          <div className="col-md-6 col-lg-3" key={i.href}>
            <Link href={i.href}><section className="content-card"><h2>{i.titulo} →</h2><p>{i.texto}</p></section></Link>
          </div>
        ))}
      </div>
    </>
  );
}
