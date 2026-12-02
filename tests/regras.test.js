import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PDFDocument } from 'pdf-lib';
import { calcularTotais, protocolo, nomePessoa, plural } from '../lib/formato.js';
import { contarPaginas, ErroValidacao } from '../lib/pdf.js';
import { lerFiltros, resumir, queryString } from '../lib/relatorio.js';
import { validarSenha, emailInstitucionalValido } from '../lib/validacao.js';

async function pdfComPaginas(n) {
  const doc = await PDFDocument.create();
  for (let i = 0; i < n; i++) doc.addPage([210, 297]);
  return new Uint8Array(await doc.save());
}

test('cálculo de páginas e folhas (frente e verso)', () => {
  assert.deepEqual(calcularTotais(3, 10, true), { totalPaginas: 30, totalFolhas: 20 });
  assert.deepEqual(calcularTotais(3, 10, false), { totalPaginas: 30, totalFolhas: 30 });
  assert.deepEqual(calcularTotais(4, 5, true), { totalPaginas: 20, totalFolhas: 10 });
});

test('protocolo no formato IMP-ANO-000000 (fuso de Fortaleza)', () => {
  assert.equal(protocolo({ id: 42, criado_em: '2026-12-02T15:00:00Z' }), 'IMP-2026-000042');
  assert.equal(protocolo({ id: 7, criado_em: '2027-01-01T02:00:00Z' }), 'IMP-2026-000007');
  assert.equal(protocolo({}), 'Nova solicitação');
});

test('nomes e plural', () => {
  assert.equal(nomePessoa('Ana', 'Lima', 'a@ifce.edu.br'), 'Ana Lima');
  assert.equal(nomePessoa('', '', 'a@ifce.edu.br'), 'a@ifce.edu.br');
  assert.equal(plural(1), '');
  assert.equal(plural(2), 's');
});

test('leitura do PDF conta as páginas', async () => {
  assert.equal(await contarPaginas(await pdfComPaginas(4)), 4);
});

test('arquivo que não é PDF é recusado', async () => {
  await assert.rejects(contarPaginas(new TextEncoder().encode('não é pdf')), ErroValidacao);
});

test('PDF acima de 10 MB é recusado', async () => {
  const grande = new Uint8Array(10 * 1024 * 1024 + 1);
  grande.set(new TextEncoder().encode('%PDF-'));
  await assert.rejects(contarPaginas(grande), /10 MB/);
});

test('PDF corrompido é recusado', async () => {
  await assert.rejects(contarPaginas(new TextEncoder().encode('%PDF-1.4 lixo')), ErroValidacao);
});

test('relatório sem parâmetros mostra só as impressas (como o original)', () => {
  assert.equal(lerFiltros({}).filtros.status, 'IMPRESSO');
  assert.equal(lerFiltros({ status: '' }).filtros.status, '');
  assert.equal(lerFiltros({ ok: 'mensagem' }).filtros.status, 'IMPRESSO');
});

test('relatório recusa data específica junto com período e período invertido', () => {
  assert.ok(lerFiltros({ data: '2026-01-01', data_inicio: '2026-01-01' }).erros.length);
  assert.ok(lerFiltros({ data_inicio: '2026-02-01', data_fim: '2026-01-01' }).erros.length);
  assert.equal(lerFiltros({ data_inicio: '2026-01-01', data_fim: '2026-02-01' }).erros.length, 0);
  assert.ok(lerFiltros({ docente: "x' or 1=1" }).erros.length);
});

test('query string do CSV repete os filtros da tela', () => {
  assert.equal(queryString({ status: 'IMPRESSO', curso: '', frente_verso: 'sim' }), 'status=IMPRESSO&frente_verso=sim');
});

test('resumo do relatório soma totais e agrupa por mês, curso, disciplina e docente', () => {
  const base = { curso_nome: 'BCC', disciplina_nome: 'BD', docente_nome: 'Ana', docente_sobrenome: '', docente_email: 'a@ifce.edu.br' };
  const linhas = [
    { ...base, id: 1, docente_id: 'a', curso_id: 1, disciplina_id: 1, total_paginas: 10, total_folhas: 5, data_referencia: '2026-11-03' },
    { ...base, id: 2, docente_id: 'a', curso_id: 1, disciplina_id: 1, total_paginas: 20, total_folhas: 20, data_referencia: '2026-12-01' },
    { ...base, id: 3, docente_id: 'b', curso_id: 2, curso_nome: 'TI', disciplina_id: 2, disciplina_nome: 'Web', docente_nome: 'Bia', total_paginas: 5, total_folhas: 5, data_referencia: '2026-12-02' },
  ];
  const r = resumir(linhas);
  assert.deepEqual(r.totais, { solicitacoes: 3, paginas: 35, folhas: 30, docentes: 2 });
  assert.deepEqual(r.porMes.map((m) => m.nome), ['11/2026', '12/2026']);
  assert.deepEqual(r.porCurso[0], { nome: 'BCC', total: 30 });
  assert.deepEqual(r.porDocente.map((d) => d.nome), ['Ana', 'Bia']);
});

test('regras de senha e e-mail institucional', () => {
  assert.ok(validarSenha('123', 'x@ifce.edu.br').length);
  assert.ok(validarSenha('12345678901', 'x@ifce.edu.br').length);
  assert.ok(validarSenha('password', 'x@ifce.edu.br').length);
  assert.ok(validarSenha('mariasilva2026', 'mariasilva@ifce.edu.br').length);
  assert.equal(validarSenha('Impressao#Tiangua26', 'docente@ifce.edu.br').length, 0);
  assert.ok(emailInstitucionalValido('docente@ifce.edu.br'));
  assert.ok(!emailInstitucionalValido('docente@gmail.com'));
  assert.ok(!emailInstitucionalValido('docente@aluno.ifce.edu.br'));
});
