import Link from 'next/link';
import { notFound } from 'next/navigation';
import { exigirAdmin } from '@/lib/auth';
import { supabaseServidor } from '@/lib/supabase/servidor';
import { atualizarUsuario } from '@/app/acoes/admin';
import FormServidor from '@/components/FormServidor';
import CamposUsuario from '@/components/CamposUsuario';

export const metadata = { title: 'Editar usuário — Administração' };

export default async function EditarUsuario({ params }) {
  await exigirAdmin();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const supabase = await supabaseServidor();
  const { data: usuario } = await supabase.from('perfis').select('*').eq('id', id).maybeSingle();
  if (!usuario) notFound();
  return (
    <>
      <div className="page-heading"><Link className="back-link" href="/administracao/usuarios">← Usuários</Link><span className="eyebrow">Administração</span><h1>{usuario.email}</h1><p>Altere os dados, o perfil, a situação ou redefina a senha.</p></div>
      <section className="content-card form-card">
        <FormServidor acao={atualizarUsuario.bind(null, usuario.id)}>
          <CamposUsuario usuario={usuario} />
          <div className="form-actions"><Link className="btn btn-light" href="/administracao/usuarios">Cancelar</Link><button className="btn btn-primary" type="submit">Salvar alterações</button></div>
        </FormServidor>
      </section>
    </>
  );
}
