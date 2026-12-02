-- Sistema de Impressões — IFCE Campus Tianguá
-- Esquema inicial: tabelas, regras de acesso (RLS), bucket de PDFs e dados iniciais.

-- Perfis (complementa auth.users)
create table public.perfis (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  nome text not null default '',
  sobrenome text not null default '',
  papel text not null default 'DOCENTE' check (papel in ('DOCENTE','FUNCIONARIO','ADMINISTRADOR')),
  ativo boolean not null default true,
  criado_em timestamptz not null default now()
);

-- Convites: só o servidor (service role) grava; libera a criação da conta no Auth
create table public.convites (
  email text primary key,
  nome text not null default '',
  sobrenome text not null default '',
  papel text not null check (papel in ('DOCENTE','FUNCIONARIO','ADMINISTRADOR')),
  criado_em timestamptz not null default now()
);

create table public.cursos (
  id bigint generated always as identity primary key,
  nome text not null unique,
  sigla text not null default '',
  ativo boolean not null default true
);

create table public.disciplinas (
  id bigint generated always as identity primary key,
  nome text not null unique,
  ativo boolean not null default true
);

create table public.disciplina_cursos (
  disciplina_id bigint not null references public.disciplinas(id) on delete cascade,
  curso_id bigint not null references public.cursos(id) on delete cascade,
  primary key (disciplina_id, curso_id)
);
create index disciplina_cursos_curso_idx on public.disciplina_cursos (curso_id);

create table public.solicitacoes (
  id bigint generated always as identity primary key,
  docente_id uuid not null references public.perfis(id) on delete restrict,
  curso_id bigint not null references public.cursos(id) on delete restrict,
  disciplina_id bigint not null references public.disciplinas(id) on delete restrict,
  arquivo_path text not null,
  frente_verso boolean not null default false,
  quantidade_copias integer not null check (quantidade_copias between 1 and 1000),
  numero_paginas integer not null check (numero_paginas >= 1),
  total_paginas integer not null default 0,
  total_folhas integer not null default 0,
  status text not null default 'AGUARDANDO' check (status in ('AGUARDANDO','IMPRESSO')),
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  impresso_em timestamptz,
  funcionario_responsavel_id uuid references public.perfis(id) on delete restrict
);
create index solicitacoes_status_criado_idx on public.solicitacoes (status, criado_em);
create index solicitacoes_docente_idx on public.solicitacoes (docente_id);
create index solicitacoes_curso_idx on public.solicitacoes (curso_id);
create index solicitacoes_disciplina_idx on public.solicitacoes (disciplina_id);
create index solicitacoes_funcionario_idx on public.solicitacoes (funcionario_responsavel_id);
create index solicitacoes_impresso_idx on public.solicitacoes (impresso_em);

-- Totais calculados no banco + vínculo curso/disciplina
create or replace function public.solicitacoes_antes_salvar() returns trigger
language plpgsql set search_path = '' as $$
begin
  if tg_op = 'INSERT' or new.curso_id is distinct from old.curso_id or new.disciplina_id is distinct from old.disciplina_id then
    if not exists (select 1 from public.disciplina_cursos dc where dc.disciplina_id = new.disciplina_id and dc.curso_id = new.curso_id) then
      raise exception 'A disciplina selecionada não está vinculada ao curso informado.';
    end if;
  end if;
  new.total_paginas := new.numero_paginas * new.quantidade_copias;
  new.total_folhas := ceil(new.numero_paginas::numeric / (case when new.frente_verso then 2 else 1 end))::int * new.quantidade_copias;
  new.atualizado_em := now();
  return new;
end $$;
create trigger solicitacoes_antes_salvar before insert or update on public.solicitacoes
for each row execute function public.solicitacoes_antes_salvar();

-- Funções de papel
create or replace function public.papel_atual() returns text
language sql stable security definer set search_path = '' as $$
  select p.papel from public.perfis p where p.id = (select auth.uid()) and p.ativo
$$;
create or replace function public.eh_equipe() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((select p.papel in ('FUNCIONARIO','ADMINISTRADOR') from public.perfis p where p.id = (select auth.uid()) and p.ativo), false)
$$;
revoke execute on function public.papel_atual() from public, anon;
revoke execute on function public.eh_equipe() from public, anon;
grant execute on function public.papel_atual() to authenticated;
grant execute on function public.eh_equipe() to authenticated;

-- Bloqueia cadastro público: só e-mails com convite viram contas
create or replace function public.antes_criar_usuario() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.convites c where c.email = lower(new.email)) then
    raise exception 'Cadastro público desativado.';
  end if;
  return new;
end $$;
create or replace function public.depois_criar_usuario() returns trigger
language plpgsql security definer set search_path = '' as $$
declare c public.convites;
begin
  select * into c from public.convites where email = lower(new.email);
  insert into public.perfis (id, email, nome, sobrenome, papel)
  values (new.id, lower(new.email), c.nome, c.sobrenome, c.papel);
  delete from public.convites where email = lower(new.email);
  return new;
end $$;
revoke execute on function public.antes_criar_usuario() from public, anon, authenticated;
revoke execute on function public.depois_criar_usuario() from public, anon, authenticated;
create trigger antes_criar_usuario before insert on auth.users
for each row execute function public.antes_criar_usuario();
create trigger depois_criar_usuario after insert on auth.users
for each row execute function public.depois_criar_usuario();

-- RLS: leitura pelo usuário logado; gravações só pelo servidor (service role)
alter table public.perfis enable row level security;
alter table public.convites enable row level security;
alter table public.cursos enable row level security;
alter table public.disciplinas enable row level security;
alter table public.disciplina_cursos enable row level security;
alter table public.solicitacoes enable row level security;

create policy perfis_leitura on public.perfis for select to authenticated
using (id = (select auth.uid()) or papel in ('FUNCIONARIO','ADMINISTRADOR') or (select public.eh_equipe()));
create policy cursos_leitura on public.cursos for select to authenticated using (true);
create policy disciplinas_leitura on public.disciplinas for select to authenticated using (true);
create policy disciplina_cursos_leitura on public.disciplina_cursos for select to authenticated using (true);
create policy solicitacoes_leitura on public.solicitacoes for select to authenticated
using (docente_id = (select auth.uid()) or (select public.eh_equipe()));

-- Visão com nomes e datas no fuso de Fortaleza (respeita o RLS de quem consulta)
create view public.vw_solicitacoes with (security_invoker = true) as
select s.*,
  (s.criado_em at time zone 'America/Fortaleza')::date as criado_data,
  (s.impresso_em at time zone 'America/Fortaleza')::date as impresso_data,
  (coalesce(s.impresso_em, s.criado_em) at time zone 'America/Fortaleza')::date as data_referencia,
  c.nome as curso_nome, c.sigla as curso_sigla,
  d.nome as disciplina_nome,
  p.nome as docente_nome, p.sobrenome as docente_sobrenome, p.email as docente_email,
  f.nome as funcionario_nome, f.sobrenome as funcionario_sobrenome, f.email as funcionario_email
from public.solicitacoes s
join public.cursos c on c.id = s.curso_id
join public.disciplinas d on d.id = s.disciplina_id
join public.perfis p on p.id = s.docente_id
left join public.perfis f on f.id = s.funcionario_responsavel_id;
revoke all on public.vw_solicitacoes from anon;
grant select on public.vw_solicitacoes to authenticated;

-- Bucket privado para os PDFs (até 10 MB, somente PDF)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('solicitacoes', 'solicitacoes', false, 10485760, array['application/pdf']);
create policy "docente envia PDF na propria pasta" on storage.objects for insert to authenticated
with check (bucket_id = 'solicitacoes' and (storage.foldername(name))[1] = (select auth.uid())::text and (select public.papel_atual()) = 'DOCENTE');
create policy "leitura de PDF pelo dono ou equipe" on storage.objects for select to authenticated
using (bucket_id = 'solicitacoes' and ((storage.foldername(name))[1] = (select auth.uid())::text or (select public.eh_equipe())));

-- Dados iniciais (mesmos do comando criar_dados_iniciais)
insert into public.cursos (nome, sigla) values
 ('Bacharelado em Ciência da Computação', 'BCC'),
 ('Técnico em Desenvolvimento de Sistemas Integrado ao Ensino Médio', 'TDS'),
 ('Técnico em Informática', 'TI'),
 ('Técnico em Informática para Internet', 'TII');
insert into public.disciplinas (nome) values
 ('Algoritmos e Programação'), ('Banco de Dados'), ('Desenvolvimento Web'),
 ('Engenharia de Software'), ('Informática Básica'),
 ('Programação Orientada a Objetos'), ('Trabalho de Conclusão de Curso');
insert into public.disciplina_cursos (disciplina_id, curso_id)
select d.id, c.id from public.disciplinas d cross join public.cursos c;
