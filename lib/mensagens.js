// Mensagens rápidas (equivalente ao django.contrib.messages) via parâmetro na URL.
export function comMensagem(caminho, tipo, texto) {
  const [base, busca = ''] = caminho.split('?');
  const params = new URLSearchParams(busca);
  params.set(tipo, texto);
  return `${base}?${params.toString()}`;
}
