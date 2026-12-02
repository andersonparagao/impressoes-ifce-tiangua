import { supabaseAdmin } from '@/lib/supabase/servidor';

// Cria a conta no Supabase Auth. O convite libera o cadastro (o banco bloqueia cadastros públicos)
// e define o papel do perfil criado automaticamente.
export async function criarConta({ email, nome, sobrenome, papel, senha }) {
  const admin = supabaseAdmin();
  const { error: erroConvite } = await admin
    .from('convites')
    .upsert({ email, nome, sobrenome, papel }, { onConflict: 'email' });
  if (erroConvite) return { erro: 'Não foi possível preparar o cadastro. Tente novamente.' };

  const { data, error } = await admin.auth.admin.createUser({
    email,
    password: senha,
    email_confirm: true,
    user_metadata: { nome, sobrenome },
  });
  if (error) {
    await admin.from('convites').delete().eq('email', email);
    if (/already|registered|exists/i.test(error.message)) {
      return { erro: 'Já existe uma conta com este e-mail.' };
    }
    return { erro: `Não foi possível criar a conta: ${error.message}` };
  }
  return { id: data.user.id };
}
