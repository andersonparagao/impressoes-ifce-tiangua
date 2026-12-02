'use client';
import { useEffect, useState, useTransition } from 'react';
import Link from 'next/link';
import { supabaseNavegador } from '@/lib/supabase/navegador';
import { BUCKET_PDFS } from '@/lib/supabase/config';

const LIMITE = 10 * 1024 * 1024;

function traduzirErroUpload(mensagem = '') {
  if (/size|large/i.test(mensagem)) return 'O arquivo deve ter no máximo 10 MB.';
  if (/mime|type/i.test(mensagem)) return 'Envie um arquivo no formato PDF.';
  return 'Não foi possível enviar o arquivo. Tente novamente.';
}

export default function FormSolicitacao({ acao, cursos, inicial = {}, usuarioId, botao, cancelarHref, arquivoAtualHref }) {
  const [cursoId, setCursoId] = useState(inicial.curso_id ? String(inicial.curso_id) : '');
  const [disciplinaId, setDisciplinaId] = useState(inicial.disciplina_id ? String(inicial.disciplina_id) : '');
  const [disciplinas, setDisciplinas] = useState([]);
  const [carregando, setCarregando] = useState(false);
  const [falhaDisciplinas, setFalhaDisciplinas] = useState(false);
  const [erro, setErro] = useState(null);
  const [etapa, setEtapa] = useState(null);
  const [, iniciar] = useTransition();

  useEffect(() => {
    if (!cursoId) {
      setDisciplinas([]);
      return;
    }
    let ativo = true;
    setCarregando(true);
    setFalhaDisciplinas(false);
    fetch(`/api/disciplinas?curso=${encodeURIComponent(cursoId)}`)
      .then((r) => r.json())
      .then((d) => ativo && setDisciplinas(d.disciplinas || []))
      .catch(() => ativo && setFalhaDisciplinas(true))
      .finally(() => ativo && setCarregando(false));
    return () => {
      ativo = false;
    };
  }, [cursoId]);

  async function enviar(evento) {
    evento.preventDefault();
    setErro(null);
    const dados = new FormData(evento.currentTarget);
    const arquivo = dados.get('arquivo_pdf');
    dados.delete('arquivo_pdf');
    const temArquivo = arquivo && typeof arquivo === 'object' && arquivo.size > 0;

    const erros = [];
    if (!arquivoAtualHref && !temArquivo) erros.push('Selecione um arquivo PDF.');
    if (temArquivo && arquivo.size > LIMITE) erros.push('O arquivo deve ter no máximo 10 MB.');
    if (temArquivo && !/\.pdf$/i.test(arquivo.name) && arquivo.type !== 'application/pdf') {
      erros.push('Envie um arquivo no formato PDF.');
    }
    if (erros.length) {
      setErro(erros);
      return;
    }

    if (temArquivo) {
      setEtapa('Enviando o arquivo…');
      const caminho = `${usuarioId}/${crypto.randomUUID()}.pdf`;
      const { error } = await supabaseNavegador()
        .storage.from(BUCKET_PDFS)
        .upload(caminho, arquivo, { contentType: 'application/pdf', upsert: false });
      if (error) {
        setEtapa(null);
        setErro(traduzirErroUpload(error.message));
        return;
      }
      dados.set('arquivo_path', caminho);
    }

    setEtapa('Lendo o PDF e salvando…');
    iniciar(async () => {
      const resultado = await acao(dados);
      if (resultado?.erro) {
        setErro(resultado.erro);
        setEtapa(null);
      }
    });
  }

  const erros = Array.isArray(erro) ? erro : erro ? [erro] : [];
  const ocupado = Boolean(etapa);
  let opcaoVazia = 'Selecione uma disciplina';
  if (!cursoId) opcaoVazia = 'Selecione primeiro o curso';
  else if (carregando) opcaoVazia = 'Carregando...';
  else if (falhaDisciplinas) opcaoVazia = 'Não foi possível carregar';

  return (
    <form onSubmit={enviar} noValidate>
      {erros.length > 0 && (
        <div className="alert alert-danger">
          {erros.length === 1 ? erros[0] : <ul className="mb-0 ps-3">{erros.map((e) => <li key={e}>{e}</li>)}</ul>}
        </div>
      )}
      <fieldset disabled={ocupado} style={{ display: 'contents' }}>
        <div className="row g-4">
          <div className="col-md-6">
            <label className="form-label" htmlFor="id_curso">Curso</label>
            <select id="id_curso" name="curso" className="form-select" value={cursoId} onChange={(e) => { setCursoId(e.target.value); setDisciplinaId(''); }}>
              <option value="">---------</option>
              {cursos.map((c) => (
                <option key={c.id} value={c.id}>{c.sigla ? `${c.nome} (${c.sigla})` : c.nome}</option>
              ))}
            </select>
          </div>
          <div className="col-md-6">
            <label className="form-label" htmlFor="id_disciplina">Disciplina</label>
            <select id="id_disciplina" name="disciplina" className="form-select" value={disciplinaId} onChange={(e) => setDisciplinaId(e.target.value)} disabled={carregando}>
              <option value="">{opcaoVazia}</option>
              {disciplinas.map((d) => (
                <option key={d.id} value={d.id}>{d.nome}</option>
              ))}
            </select>
          </div>
          <div className="col-12">
            <label className="form-label" htmlFor="id_arquivo_pdf">Arquivo PDF</label>
            {arquivoAtualHref && (
              <div className="small mb-2">
                Arquivo atual: <a href={arquivoAtualHref} target="_blank" rel="noopener">visualizar PDF</a>. Envie outro apenas se quiser substituí-lo.
              </div>
            )}
            <input id="id_arquivo_pdf" name="arquivo_pdf" type="file" className="form-control" accept="application/pdf,.pdf" />
            <div className="form-text">Somente PDF, com tamanho máximo de 10 MB.</div>
          </div>
          <div className="col-md-6">
            <label className="form-label" htmlFor="id_quantidade_copias">Quantidade de cópias</label>
            <input id="id_quantidade_copias" name="quantidade_copias" type="number" min="1" max="1000" className="form-control" defaultValue={inicial.quantidade_copias ?? ''} />
          </div>
          <div className="col-md-6 d-flex align-items-end">
            <div className="form-check form-switch duplex-switch">
              <input id="id_frente_verso" name="frente_verso" type="checkbox" role="switch" className="form-check-input" defaultChecked={Boolean(inicial.frente_verso)} />
              <label className="form-check-label" htmlFor="id_frente_verso">
                <strong>Imprimir frente e verso</strong>
                <small>Economiza folhas de papel</small>
              </label>
            </div>
          </div>
        </div>
        <div className="form-actions">
          {etapa && <span className="me-auto align-self-center small text-muted">{etapa}</span>}
          <Link className="btn btn-light" href={cancelarHref}>Cancelar</Link>
          <button className="btn btn-primary" type="submit">{botao}</button>
        </div>
      </fieldset>
    </form>
  );
}
