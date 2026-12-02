import Link from 'next/link';
import { exigirEquipe } from '@/lib/auth';
import { supabaseServidor } from '@/lib/supabase/servidor';
import { data, nomeDocente, nomePessoa, protocolo } from '@/lib/formato';
import { buscarSolicitacoes, lerFiltros, queryString, resumir } from '@/lib/relatorio';
import StatusBadge from '@/components/StatusBadge';
import { GraficoBarras, GraficoCurso, GraficoMes } from '@/components/Graficos';

export const metadata = { title: 'Relatórios de impressão' };

export default async function Relatorios({ searchParams }) {
  await exigirEquipe();
  const { filtros: f, erros } = lerFiltros(await searchParams);
  const supabase = await supabaseServidor();
  const [{ data: cursos }, { data: docentes }, { data: disciplinas }] = await Promise.all([
    supabase.from('cursos').select('id, nome, sigla').order('nome'),
    supabase.from('perfis').select('id, nome, sobrenome, email, ativo').eq('papel', 'DOCENTE').order('nome').order('sobrenome').order('email'),
    supabase.from('disciplinas').select('id, nome').order('nome'),
  ]);
  const linhas = erros.length ? [] : await buscarSolicitacoes(supabase, f);
  const { totais, porMes, porCurso, porDisciplina, porDocente } = resumir(linhas);
  const qs = queryString(f);

  return (
    <>
      <div className="page-heading d-flex flex-column flex-md-row justify-content-between align-items-md-end gap-3">
        <div><span className="eyebrow">Gestão e indicadores</span><h1>Relatórios de impressão</h1><p>Os indicadores consideram os filtros aplicados abaixo.</p></div>
        <a className="btn btn-outline-primary" href={`/relatorios/exportar${qs ? `?${qs}` : ''}`}>Exportar CSV</a>
      </div>

      <section className="content-card filter-card mb-4">
        <form method="get">
          <div className="row g-3">
            {erros.length > 0 && <div className="col-12"><div className="alert alert-danger mb-0">{erros.join(' ')}</div></div>}
            <div className="col-sm-6 col-lg-2"><label className="form-label" htmlFor="data">Data específica</label><input id="data" type="date" name="data" className="form-control" defaultValue={f.data} /></div>
            <div className="col-sm-6 col-lg-2"><label className="form-label" htmlFor="data_inicio">Início</label><input id="data_inicio" type="date" name="data_inicio" className="form-control" defaultValue={f.data_inicio} /></div>
            <div className="col-sm-6 col-lg-2"><label className="form-label" htmlFor="data_fim">Fim</label><input id="data_fim" type="date" name="data_fim" className="form-control" defaultValue={f.data_fim} /></div>
            <div className="col-sm-6 col-lg-3">
              <label className="form-label" htmlFor="curso">Curso</label>
              <select id="curso" name="curso" className="form-select" defaultValue={f.curso}>
                <option value="">Todos os cursos</option>
                {(cursos || []).map((c) => <option key={c.id} value={c.id}>{c.sigla ? `${c.nome} (${c.sigla})` : c.nome}</option>)}
              </select>
            </div>
            <div className="col-sm-6 col-lg-3">
              <label className="form-label" htmlFor="docente">Docente</label>
              <select id="docente" name="docente" className="form-select" defaultValue={f.docente}>
                <option value="">Todos os docentes</option>
                {(docentes || []).map((d) => (
                  <option key={d.id} value={d.id}>{nomePessoa(d.nome, d.sobrenome, d.email)}{d.ativo ? '' : ' (inativo)'}</option>
                ))}
              </select>
            </div>
            <div className="col-sm-6 col-lg-3">
              <label className="form-label" htmlFor="disciplina">Disciplina</label>
              <select id="disciplina" name="disciplina" className="form-select" defaultValue={f.disciplina}>
                <option value="">Todas as disciplinas</option>
                {(disciplinas || []).map((d) => <option key={d.id} value={d.id}>{d.nome}</option>)}
              </select>
            </div>
            <div className="col-sm-6 col-lg-3">
              <label className="form-label" htmlFor="status">Status</label>
              <select id="status" name="status" className="form-select" defaultValue={f.status}>
                <option value="">Todos os status</option>
                <option value="AGUARDANDO">Aguardando impressão</option>
                <option value="IMPRESSO">Impresso</option>
              </select>
            </div>
            <div className="col-sm-6 col-lg-3">
              <label className="form-label" htmlFor="frente_verso">Modo de impressão</label>
              <select id="frente_verso" name="frente_verso" className="form-select" defaultValue={f.frente_verso}>
                <option value="">Frente e verso: todos</option>
                <option value="sim">Sim</option>
                <option value="nao">Não</option>
              </select>
            </div>
            <div className="col-lg-3 d-flex align-items-end gap-2">
              <button className="btn btn-primary flex-grow-1" type="submit">Aplicar filtros</button>
              <Link className="btn btn-light" href="/relatorios">Limpar</Link>
            </div>
          </div>
        </form>
      </section>

      <div className="row g-3 mb-4">
        <div className="col-6 col-lg-3"><div className="metric-card accent-primary"><span>Solicitações</span><strong>{totais.solicitacoes}</strong><small>registros encontrados</small></div></div>
        <div className="col-6 col-lg-3"><div className="metric-card accent-success"><span>Páginas</span><strong>{totais.paginas}</strong><small>volume de impressão</small></div></div>
        <div className="col-6 col-lg-3"><div className="metric-card accent-info"><span>Folhas</span><strong>{totais.folhas}</strong><small>estimativa de consumo</small></div></div>
        <div className="col-6 col-lg-3"><div className="metric-card accent-warning"><span>Docentes</span><strong>{totais.docentes}</strong><small>usuários distintos</small></div></div>
      </div>

      <div className="row g-4 mb-4">
        <div className="col-lg-7"><section className="content-card chart-card"><div className="card-heading"><div><h2>Páginas por mês</h2><p>Evolução do volume selecionado.</p></div></div><div className="chart-wrap"><GraficoMes dados={porMes} /></div></section></div>
        <div className="col-lg-5"><section className="content-card chart-card"><div className="card-heading"><div><h2>Páginas por curso</h2><p>Distribuição entre os cursos.</p></div></div><div className="chart-wrap"><GraficoCurso dados={porCurso} /></div></section></div>
        <div className="col-lg-6"><section className="content-card chart-card"><div className="card-heading"><div><h2>Principais disciplinas</h2><p>Até oito resultados.</p></div></div><div className="chart-wrap"><GraficoBarras dados={porDisciplina} /></div></section></div>
        <div className="col-lg-6"><section className="content-card chart-card"><div className="card-heading"><div><h2>Volume por docente</h2><p>Até oito resultados.</p></div></div><div className="chart-wrap"><GraficoBarras dados={porDocente} cor="azul" /></div></section></div>
      </div>

      <section className="content-card">
        <div className="card-heading"><div><h2>Dados detalhados</h2><p>Até 100 registros na tela; use o CSV para o conjunto completo.</p></div></div>
        {linhas.length ? (
          <div className="table-responsive">
            <table className="table align-middle app-table mb-0">
              <thead><tr><th>Protocolo</th><th>Data</th><th>Docente</th><th>Curso / disciplina</th><th>Páginas</th><th>Folhas</th><th>Status</th></tr></thead>
              <tbody>
                {linhas.slice(0, 100).map((item) => (
                  <tr key={item.id}>
                    <td><Link href={`/solicitacoes/${item.id}`}><strong>{protocolo(item)}</strong></Link></td>
                    <td>{data(item.impresso_em || item.criado_em)}</td>
                    <td>{nomeDocente(item)}</td>
                    <td>{item.disciplina_nome}<small>{item.curso_sigla || item.curso_nome}</small></td>
                    <td>{item.total_paginas}</td>
                    <td>{item.total_folhas}</td>
                    <td><StatusBadge status={item.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state compact"><div>📊</div><h3>Sem dados para os filtros</h3><p>Altere os critérios e tente novamente.</p></div>
        )}
      </section>
    </>
  );
}
