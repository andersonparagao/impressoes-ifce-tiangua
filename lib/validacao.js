// Mesmas regras dos validadores de senha do Django.
const SENHAS_COMUNS = new Set([
  '12345678', '123456789', '1234567890', 'password', 'password1', 'senha123', 'senha1234',
  'qwerty123', 'abc12345', '11111111', '00000000', 'iloveyou', 'admin123', 'ifce2024', 'ifce2025', 'ifce2026',
]);
export function validarSenha(senha, email = '') {
  const erros = [];
  if (!senha || senha.length < 8) erros.push('A senha deve ter pelo menos 8 caracteres.');
  if (/^\d+$/.test(senha || '')) erros.push('A senha não pode ser inteiramente numérica.');
  if (SENHAS_COMUNS.has((senha || '').toLowerCase())) erros.push('Esta senha é muito comum.');
  const usuarioEmail = (email.split('@')[0] || '').toLowerCase();
  if (usuarioEmail.length >= 3 && (senha || '').toLowerCase().includes(usuarioEmail)) {
    erros.push('A senha é muito parecida com o e-mail.');
  }
  return erros;
}

export const DOMINIO_INSTITUCIONAL = 'ifce.edu.br';
export function emailInstitucionalValido(email) {
  return /^[^\s@]+@[^\s@]+$/.test(email) && email.split('@')[1] === DOMINIO_INSTITUCIONAL;
}
