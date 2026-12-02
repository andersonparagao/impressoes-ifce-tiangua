'use server';
import { redirect } from 'next/navigation';
import { supabaseAdmin } from '@/lib/supabase/servidor';
import { BUCKET_PDFS } from '@/lib/supabase/config';
import { usuarioAtual } from '@/lib/auth';
import { contarPaginas, ErroValidacao } from '@/lib/pdf';
import { comMensagem } from '@/lib/mensagens';
import { protocolo } from '@/lib/formato';

async function exigirDocente() {
  const usuario = await usuarioAtual();
  if (!usuario) redirect('/entrar');
  if (usuario.papel !== 'DOCENTE') {
    redirect(comMensagem('/operacao', 'info', 'A criação de solicitações é destinada ao perfil Docente.'));
  }
  return usuario;
}

async function validarCampos(formData, admin) {
  const erros = [];
  const cursoId = Number(formData.get('curso'));
  const disciplinaId = Number(formData.get('disciplina'));
  const copias = Number(formData.get('quantidade_copias'));
  const frenteVerso = formData.get('frente_verso') === 'on';

  if (!cursoId) erros.push('Selecione o curso.');
  if (!disciplinaId) erros.push('Selecione a disciplina.');
  if (!Number.isInteger(copias) || copias < 1) erros.push('Informe a quantidade de cópias (mínimo 1).');
  else if (copias > 1000) erros.push('A quantidade máxima por solicitação é 1.000 cópias.');

  if (cursoId && disciplinaId) {
    const [{ data: curso }, { data: disciplina }, { data: vinculo }] = await Promise.all([
      admin.from('cursos').select('ativo').eq('id', cursoId).maybeSingle(),
      admin.from('disciplinas').select('ativo').eq('id', disciplinaId).maybeSingle(),
      admin.from('disciplina_cursos').select('curso_id').eq('curso_id', cursoId).eq('disciplina_id', disciplinaId).maybeSingle(),
    ]);
    if (!curso?.ativo) erros.push('Selecione um curso válido.');
    if (!disciplina?.ativo) erros.push('Selecione uma disciplina válida.');
    else if (!vinculo) erros.push('A disciplina selecionada não está vinculada ao curso informado.');
  }
  return {
    erros,
    dados: { curso_id: cursoId, disciplina_id: disciplinaId, quantidade_copias: copias, frente_verso: frenteVerso },
  };
}

// Confere o PDF que o navegador enviou direto ao Storage e conta as páginas.
async function lerArquivoEnviado(admin, usuario, caminho) {
  const valido = caminho.startsWith(`${usuario.id}/`) && /^[\w-]+\/[\w-]+\.pdf$/.test(caminho);
  if (!valido) throw new ErroValidacao('Arquivo inválido. Envie o PDF novamente.');
  const { data, error } = await admin.storage.from(BUCKET_PDFS).download(caminho);
  if (error || !data) throw new ErroValidacao('Não foi possível receber o arquivo. Envie novamente.');
  return contarPaginas(new Uint8Array(await data.arrayBuffer()));
}

async function removerArquivo(admin, usuario, caminho) {
  if (caminho && caminho.startsWith(`${usuario.id}/`)) {
    await admin.storage.from(BUCKET_PDFS).remove([caminho]);
  }
}

export async function criarSolicitacao(formData) {
  const usuario = await exigirDocente();
  const admin = supabaseAdmin();
  const caminho = String(formData.get('arquivo_path') || '');
  const { erros, dados } = await validarCampos(formData, admin);

  let paginas = null;
  if (!caminho) {
    erros.push('Selecione um arquivo PDF.');
  } else {
    try {
      paginas = await lerArquivoEnviado(admin, usuario, caminho);
    } catch (erro) {
      erros.push(erro instanceof ErroValidacao ? erro.message : 'Não foi possível ler o PDF.');
    }
  }
  if (erros.length) {
    await removerArquivo(admin, usuario, caminho);
    return { erro: erros };
  }

  const { data, error } = await admin
    .from('solicitacoes')
    .insert({ ...dados, docente_id: usuario.id, arquivo_path: caminho, numero_paginas: paginas })
    .select('id, criado_em')
    .single();
  if (error) {
    await removerArquivo(admin, usuario, caminho);
    return { erro: 'Não foi possível salvar a solicitação. Tente novamente.' };
  }
  redirect(comMensagem(`/solicitacoes/${data.id}`, 'ok', `Solicitação ${protocolo(data)} enviada para impressão.`));
}

export async function editarSolicitacao(id, formData) {
  const usuario = await exigirDocente();
  const admin = supabaseAdmin();
  const { data: atual } = await admin
    .from('solicitacoes')
    .select('*')
    .eq('id', id)
    .eq('docente_id', usuario.id)
    .maybeSingle();
  if (!atual) redirect(comMensagem('/solicitacoes', 'erro', 'Solicitação não encontrada.'));
  if (atual.status !== 'AGUARDANDO') {
    redirect(comMensagem(`/solicitacoes/${id}`, 'erro', 'Uma solicitação já impressa não pode ser editada.'));
  }

  const caminhoNovo = String(formData.get('arquivo_path') || '');
  const { erros, dados } = await validarCampos(formData, admin);
  let paginas = atual.numero_paginas;
  if (caminhoNovo) {
    try {
      paginas = await lerArquivoEnviado(admin, usuario, caminhoNovo);
    } catch (erro) {
      erros.push(erro instanceof ErroValidacao ? erro.message : 'Não foi possível ler o PDF.');
    }
  }
  if (erros.length) {
    await removerArquivo(admin, usuario, caminhoNovo);
    return { erro: erros };
  }

  const { data: alteradas, error } = await admin
    .from('solicitacoes')
    .update({ ...dados, numero_paginas: paginas, ...(caminhoNovo ? { arquivo_path: caminhoNovo } : {}) })
    .eq('id', id)
    .eq('status', 'AGUARDANDO')
    .select('id');
  if (error || !alteradas?.length) {
    await removerArquivo(admin, usuario, caminhoNovo);
    if (error) return { erro: 'Não foi possível salvar as alterações. Tente novamente.' };
    redirect(comMensagem(`/solicitacoes/${id}`, 'erro', 'Uma solicitação já impressa não pode ser editada.'));
  }
  if (caminhoNovo) await removerArquivo(admin, usuario, atual.arquivo_path);
  redirect(comMensagem(`/solicitacoes/${id}`, 'ok', 'Solicitação atualizada com sucesso.'));
}

export async function excluirSolicitacao(id) {
  const usuario = await exigirDocente();
  const admin = supabaseAdmin();
  const { data: removidas } = await admin
    .from('solicitacoes')
    .delete()
    .eq('id', id)
    .eq('docente_id', usuario.id)
    .eq('status', 'AGUARDANDO')
    .select('id, criado_em, arquivo_path');
  if (!removidas?.length) {
    redirect(comMensagem(`/solicitacoes/${id}`, 'erro', 'Uma solicitação já impressa não pode ser excluída.'));
  }
  await removerArquivo(admin, usuario, removidas[0].arquivo_path);
  redirect(comMensagem('/solicitacoes', 'ok', `Solicitação ${protocolo(removidas[0])} excluída.`));
}

export async function marcarImpresso(id, origem) {
  const usuario = await usuarioAtual();
  if (!usuario) redirect('/entrar');
  if (!usuario.podeOperar) {
    redirect(comMensagem('/painel', 'erro', 'Esta área é exclusiva da equipe de impressão.'));
  }
  const admin = supabaseAdmin();
  const destino = origem === 'detalhe' ? `/solicitacoes/${Number(id)}` : '/operacao';
  const { data: alteradas } = await admin
    .from('solicitacoes')
    .update({ status: 'IMPRESSO', impresso_em: new Date().toISOString(), funcionario_responsavel_id: usuario.id })
    .eq('id', id)
    .eq('status', 'AGUARDANDO')
    .select('id, criado_em');
  if (alteradas?.length) {
    redirect(comMensagem(destino, 'ok', `Solicitação ${protocolo(alteradas[0])} marcada como impressa.`));
  }
  const { data: existente } = await admin.from('solicitacoes').select('id, criado_em').eq('id', id).maybeSingle();
  if (!existente) redirect(comMensagem('/operacao', 'erro', 'Solicitação não encontrada.'));
  redirect(comMensagem(destino, 'info', `A solicitação ${protocolo(existente)} já estava marcada como impressa.`));
}
