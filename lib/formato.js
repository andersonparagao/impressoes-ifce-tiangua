const TZ = 'America/Fortaleza';

const fmtData = new Intl.DateTimeFormat('pt-BR', { timeZone: TZ, day: '2-digit', month: '2-digit', year: 'numeric' });
const fmtHora = new Intl.DateTimeFormat('pt-BR', { timeZone: TZ, hour: '2-digit', minute: '2-digit', hour12: false });
const fmtAno = new Intl.DateTimeFormat('en-US', { timeZone: TZ, year: 'numeric' });
const fmtIso = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' });

export const STATUS = { AGUARDANDO: 'Aguardando impressão', IMPRESSO: 'Impresso' };

export function data(iso) {
  return iso ? fmtData.format(new Date(iso)) : '';
}
export function hora(iso) {
  return iso ? fmtHora.format(new Date(iso)) : '';
}
export function dataHora(iso) {
  return iso ? `${data(iso)} ${hora(iso)}` : '';
}
export function dataHoraExtenso(iso) {
  return iso ? `${data(iso)}, às ${hora(iso)}` : '';
}
export function hojeLocal() {
  return fmtIso.format(new Date());
}
export function protocolo(s) {
  if (!s?.id) return 'Nova solicitação';
  const ano = s.criado_em ? fmtAno.format(new Date(s.criado_em)) : fmtAno.format(new Date());
  return `IMP-${ano}-${String(s.id).padStart(6, '0')}`;
}
export function nomePessoa(nome, sobrenome, email) {
  return `${nome || ''} ${sobrenome || ''}`.trim() || email || '';
}
export function nomeDocente(s) {
  return nomePessoa(s.docente_nome, s.docente_sobrenome, s.docente_email);
}
export function nomeFuncionario(s) {
  return nomePessoa(s.funcionario_nome, s.funcionario_sobrenome, s.funcionario_email);
}
export function plural(n, sufixo = 's') {
  return Number(n) === 1 ? '' : sufixo;
}
export function truncar(texto, max) {
  return texto.length > max ? `${texto.slice(0, max - 1)}…` : texto;
}
export function calcularTotais(numeroPaginas, copias, frenteVerso) {
  const totalPaginas = numeroPaginas * copias;
  const totalFolhas = Math.ceil(numeroPaginas / (frenteVerso ? 2 : 1)) * copias;
  return { totalPaginas, totalFolhas };
}
