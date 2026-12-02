import { PDFDocument } from 'pdf-lib';

export const TAMANHO_MAXIMO = 10 * 1024 * 1024;

export class ErroValidacao extends Error {}

// Lê o PDF e devolve o número de páginas (mesmas regras do sistema original).
export async function contarPaginas(bytes) {
  if (bytes.byteLength > TAMANHO_MAXIMO) {
    throw new ErroValidacao('O arquivo deve ter no máximo 10 MB.');
  }
  const inicio = new TextDecoder().decode(bytes.slice(0, 5));
  if (inicio !== '%PDF-') {
    throw new ErroValidacao('O conteúdo do arquivo não corresponde a um PDF válido.');
  }
  let documento;
  try {
    documento = await PDFDocument.load(bytes, { updateMetadata: false });
  } catch (erro) {
    if (erro?.name === 'EncryptedPDFError' || /encrypt/i.test(erro?.message || '')) {
      throw new ErroValidacao('PDFs protegidos por senha não são aceitos.');
    }
    throw new ErroValidacao('Não foi possível ler o PDF. Verifique se o arquivo não está corrompido.');
  }
  let paginas = 0;
  try {
    paginas = documento.getPageCount();
  } catch {
    throw new ErroValidacao('Não foi possível ler o PDF. Verifique se o arquivo não está corrompido.');
  }
  if (paginas < 1) throw new ErroValidacao('O PDF precisa ter pelo menos uma página.');
  return paginas;
}
