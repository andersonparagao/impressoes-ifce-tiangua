const DATA = /^\d{4}-\d{2}-\d{2}$/;
const UUID = /^[0-9a-f-]{36}$/i;
const IGNORAR = new Set(['ok', 'erro', 'info']);

// Lê e valida os filtros (mesmas regras do RelatorioFiltroForm do sistema original).
export function lerFiltros(params) {
  const entrada = Object.fromEntries(Object.entries(params || {}).filter(([k]) => !IGNORAR.has(k)));
  const semParametros = Object.keys(entrada).length === 0;
  const valor = (k) => (typeof entrada[k] === 'string' ? entrada[k].trim() : '');
  const f = {
    data: valor('data'),
    data_inicio: valor('data_inicio'),
    data_fim: valor('data_fim'),
    curso: valor('curso'),
    docente: valor('docente'),
    disciplina: valor('disciplina'),
    status: semParametros ? 'IMPRESSO' : valor('status'),
    frente_verso: valor('frente_verso'),
  };
  const erros = [];
  for (const k of ['data', 'data_inicio', 'data_fim']) {
    if (f[k] && !DATA.test(f[k])) erros.push('Informe uma data válida.');
  }
  if (f.data && (f.data_inicio || f.data_fim)) erros.push('Use a data específica ou o período, não os dois ao mesmo tempo.');
  if (f.data_inicio && f.data_fim && f.data_inicio > f.data_fim) erros.push('A data inicial não pode ser posterior à data final.');
  if (f.curso && !/^\d+$/.test(f.curso)) erros.push('Selecione um curso válido.');
  if (f.disciplina && !/^\d+$/.test(f.disciplina)) erros.push('Selecione uma disciplina válida.');
  if (f.docente && !UUID.test(f.docente)) erros.push('Selecione um docente válido.');
  if (f.status && !['AGUARDANDO', 'IMPRESSO'].includes(f.status)) erros.push('Selecione um status válido.');
  if (f.frente_verso && !['sim', 'nao'].includes(f.frente_verso)) erros.push('Selecione um modo de impressão válido.');
  return { filtros: f, erros: [...new Set(erros)] };
}

export function queryString(f) {
  const p = new URLSearchParams();
  Object.entries(f).forEach(([k, v]) => v && p.set(k, v));
  return p.toString();
}

function aplicar(consulta, f) {
  if (f.data) consulta = consulta.eq('data_referencia', f.data);
  if (f.data_inicio) consulta = consulta.gte('data_referencia', f.data_inicio);
  if (f.data_fim) consulta = consulta.lte('data_referencia', f.data_fim);
  if (f.curso) consulta = consulta.eq('curso_id', Number(f.curso));
  if (f.docente) consulta = consulta.eq('docente_id', f.docente);
  if (f.disciplina) consulta = consulta.eq('disciplina_id', Number(f.disciplina));
  if (f.status) consulta = consulta.eq('status', f.status);
  if (f.frente_verso) consulta = consulta.eq('frente_verso', f.frente_verso === 'sim');
  return consulta;
}

// Busca todas as linhas filtradas (em páginas de 1.000, limite do Supabase por consulta).
export async function buscarSolicitacoes(supabase, f) {
  const linhas = [];
  for (let inicio = 0; ; inicio += 1000) {
    const consulta = aplicar(supabase.from('vw_solicitacoes').select('*'), f)
      .order('criado_em', { ascending: false })
      .order('id', { ascending: false })
      .range(inicio, inicio + 999);
    const { data, error } = await consulta;
    if (error) throw new Error(error.message);
    linhas.push(...data);
    if (data.length < 1000) break;
  }
  return linhas;
}

function somarPor(linhas, chave, rotulo) {
  const mapa = new Map();
  for (const s of linhas) {
    const k = chave(s);
    const atual = mapa.get(k) || { nome: rotulo(s), total: 0 };
    atual.total += s.total_paginas;
    mapa.set(k, atual);
  }
  return [...mapa.values()];
}

export function resumir(linhas) {
  const totais = {
    solicitacoes: linhas.length,
    paginas: linhas.reduce((t, s) => t + s.total_paginas, 0),
    folhas: linhas.reduce((t, s) => t + s.total_folhas, 0),
    docentes: new Set(linhas.map((s) => s.docente_id)).size,
  };
  const porMes = somarPor(linhas, (s) => s.data_referencia.slice(0, 7), (s) => {
    const [ano, mes] = s.data_referencia.split('-');
    return `${mes}/${ano}`;
  }).sort((a, b) => a.nome.split('/').reverse().join('').localeCompare(b.nome.split('/').reverse().join('')));
  const top = (lista) => lista.sort((a, b) => b.total - a.total).slice(0, 8);
  const porCurso = top(somarPor(linhas, (s) => s.curso_id, (s) => s.curso_nome));
  const porDisciplina = top(somarPor(linhas, (s) => s.disciplina_id, (s) => s.disciplina_nome));
  const porDocente = top(
    somarPor(linhas, (s) => s.docente_id, (s) => `${s.docente_nome} ${s.docente_sobrenome}`.trim() || s.docente_email),
  );
  return { totais, porMes, porCurso, porDisciplina, porDocente };
}
