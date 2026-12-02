import { usuarioAtual } from '@/lib/auth';
import { supabaseServidor } from '@/lib/supabase/servidor';
import { dataHora, nomeDocente, nomeFuncionario, protocolo, STATUS } from '@/lib/formato';
import { buscarSolicitacoes, lerFiltros } from '@/lib/relatorio';

function celula(valor) {
  let texto = String(valor ?? '');
  if (/^[=+\-@]/.test(texto)) texto = `'${texto}`; // evita fórmulas ao abrir no Excel
  return /[";\n\r]/.test(texto) ? `"${texto.replace(/"/g, '""')}"` : texto;
}

export async function GET(request) {
  const usuario = await usuarioAtual();
  if (!usuario) return Response.redirect(new URL('/entrar', request.url));
  if (!usuario.podeOperar) return new Response('Esta área é exclusiva da equipe de impressão.', { status: 403 });

  const params = Object.fromEntries(new URL(request.url).searchParams);
  const { filtros, erros } = lerFiltros(Object.keys(params).length ? params : { status: '' });
  const supabase = await supabaseServidor();
  const linhas = erros.length ? [] : await buscarSolicitacoes(supabase, filtros);

  const cabecalho = ['Protocolo', 'Data da solicitação', 'Data da impressão', 'Docente', 'Curso', 'Disciplina', 'Cópias', 'Duplex', 'Páginas', 'Folhas', 'Status', 'Responsável'];
  const corpo = linhas.map((s) => [
    protocolo(s), dataHora(s.criado_em), dataHora(s.impresso_em), nomeDocente(s), s.curso_nome, s.disciplina_nome,
    s.quantidade_copias, s.frente_verso ? 'Sim' : 'Não', s.total_paginas, s.total_folhas, STATUS[s.status],
    s.funcionario_responsavel_id ? nomeFuncionario(s) : '',
  ]);
  const csv = '﻿' + [cabecalho, ...corpo].map((linha) => linha.map(celula).join(';')).join('\r\n') + '\r\n';
  return new Response(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="relatorio-impressoes-ifce.csv"',
      'Cache-Control': 'no-store',
    },
  });
}
