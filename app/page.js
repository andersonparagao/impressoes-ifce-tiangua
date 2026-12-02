import { redirect } from 'next/navigation';
import { exigirUsuario } from '@/lib/auth';

export default async function Inicio({ searchParams }) {
  const usuario = await exigirUsuario();
  const params = new URLSearchParams(await searchParams);
  const busca = params.toString() ? `?${params.toString()}` : '';
  redirect((usuario.podeOperar ? '/operacao' : '/painel') + busca);
}
