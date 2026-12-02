# IFCE Impressões — Campus Tianguá (Next.js + Supabase + Vercel)

Nova versão do sistema de solicitações de impressão, com as mesmas telas e funções do sistema Django original e estas correções:

- cada usuário pode **alterar a própria senha** (menu do usuário → Alterar senha);
- o perfil **Administrador** já dá acesso à Administração (não existe mais o `is_staff` separado);
- a página de **relatórios não recarrega sozinha** (só a fila de impressão se atualiza a cada 60 s);
- o filtro de docentes nos relatórios inclui **docentes inativos**;
- o CSV exporta exatamente os filtros mostrados na tela;
- a edição mostra o PDF atual por um link protegido (antes apontava para `/media/`, que não era servido);
- o cadastro público fica bloqueado no próprio banco: só o administrador cria contas.

## Arquitetura

| Parte | Onde |
| --- | --- |
| Telas e regras | Next.js 15 (App Router) no Vercel |
| Login | Supabase Auth (e-mail institucional e senha) |
| Banco | Supabase Postgres com RLS (`supabase/migrations/0001_esquema_inicial.sql`) |
| PDFs | Supabase Storage, bucket privado `solicitacoes` (até 10 MB, só PDF) |

O PDF vai direto do navegador para o Storage (o Vercel limita requisições a 4,5 MB). Em seguida o servidor baixa o arquivo, confere se é um PDF válido e sem senha, conta as páginas e só então grava a solicitação. Os totais de páginas e folhas são recalculados por um gatilho no banco.

## Variáveis de ambiente (Vercel → Settings → Environment Variables)

| Variável | Valor |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | URL do projeto Supabase |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | chave publicável (`sb_publishable_...`) |
| `SUPABASE_SECRET_KEY` | chave secreta (`sb_secret_...`) — **nunca** exponha no navegador |

As chaves ficam em Supabase → Project Settings → API Keys.

## Primeiro acesso

1. Abra o site e clique em **Fazer a configuração inicial** (aparece enquanto não há administrador).
2. Crie o administrador com seu e-mail `@ifce.edu.br` e uma senha forte.
3. Em **Administração → Usuários**, cadastre funcionários e docentes.

Os cursos e disciplinas iniciais (os mesmos do comando `criar_dados_iniciais`) já vêm no banco.

## Desenvolvimento local

```bash
npm install
cp .env.example .env.local   # preencha as três variáveis
npm run dev
npm test                     # regras de cálculo, PDF, relatórios e senha
```

## Cuidados no plano gratuito

- O Supabase pausa projetos gratuitos após uma semana sem uso; basta abrir o painel do Supabase para reativar.
- O armazenamento gratuito de arquivos é de 1 GB.
