export const schema = `

-- ENUMs

-- ENUM de Categorias

DO $$ BEGIN
    CREATE TYPE categoria AS ENUM ('Avisos Administrativos', 'Bolsas', 'Comunidade', 'Divulgação', 'Estágios', 'Eventos');
    EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- Bancos criados por versões antigas deste arquivo têm a categoria "Estágio" (singular).
-- O site usa "Estágios" (como na migration 20261026135239); aqui o valor antigo é renomeado.
DO $$ BEGIN
    IF EXISTS (SELECT 1 FROM pg_enum e JOIN pg_type t ON t.oid = e.enumtypid WHERE t.typname = 'categoria' AND e.enumlabel = 'Estágio')
       AND NOT EXISTS (SELECT 1 FROM pg_enum e JOIN pg_type t ON t.oid = e.enumtypid WHERE t.typname = 'categoria' AND e.enumlabel = 'Estágios') THEN
        ALTER TYPE categoria RENAME VALUE 'Estágio' TO 'Estágios';
    END IF;
END $$;

-- ENUM de Status de Denúncia

DO $$ BEGIN
    CREATE TYPE status_denuncia AS ENUM ('PENDENTE', 'APROVADA', 'REJEITADA');
    EXCEPTION WHEN duplicate_object THEN NULL;
END $$;


-- Tabelas

-- 1. Usuários

create table if not exists public.usuarios (
  email text not null,
  nome_completo text not null,
  nome_usuario text not null,
  senha text not null,
  ativo boolean not null default false,
  token json null,
  bio text null,
  constraint usuarios_pkey primary key (email),
  constraint usuarios_nome_usuario_key unique (nome_usuario)
) TABLESPACE pg_default;

-- 2. Usuários_Categorias

create table if not exists public.usuarios_categorias (
  email_usuario text not null,
  categoria public.categoria not null,
  constraint usuarios_categorias_pkey primary key (email_usuario, categoria),
  constraint usuarios_categorias_email_usuario_fkey foreign KEY (email_usuario) references usuarios (email) on update CASCADE on delete CASCADE
) TABLESPACE pg_default;

-- 3. Publicações

create table if not exists public.publicacoes (
  id uuid not null default gen_random_uuid (),
  criado_em timestamp without time zone not null default now(),
  autor_email text not null,
  titulo text not null,
  descricao text not null,
  categoria categoria[] null,
  imagem json null,
  link text null,
  expiracao date not null,
  qtd_visualizacoes smallint not null default '0'::smallint,
  telefone text null,
  email text null,
  anexo json null,
  constraint publicacoes_pkey primary key (id),
  constraint publicacoes_autor_email_fkey foreign KEY (autor_email) references usuarios (email)
) TABLESPACE pg_default;

-- 4. Denúncias

create table if not exists public.denuncias (
  id uuid not null default gen_random_uuid (),
  usuario_email text not null,
  publicacao_id uuid null,
  titulo_publicacao text not null,
  motivo text not null,
  descricao text null,
  status public.status_denuncia not null default 'PENDENTE'::status_denuncia,
  criada_em timestamp without time zone not null default now(),
  resposta text null,
  analisada_em timestamp without time zone null,
  publicacao_ref uuid null,
  autor_publicacao text null,
  publicacao_criada_em timestamp without time zone null,
  constraint denuncias_pkey primary key (id),
  constraint unique_denuncia_user_publicacao unique (usuario_email, publicacao_id),
  constraint denuncias_publicacao_id_fkey foreign KEY (publicacao_id) references publicacoes (id) on update CASCADE on delete set null,
  constraint denuncias_usuario_email_fkey foreign KEY (usuario_email) references usuarios (email) on update CASCADE on delete CASCADE
) TABLESPACE pg_default;

-- 5. Notificações

create table if not exists public.notificacoes (
  id uuid not null default gen_random_uuid (),
  gerada_em timestamp without time zone not null default now(),
  tipo text not null,
  publicacao_id uuid null,
  denuncia_id uuid null,
  constraint notificacoes_pkey primary key (id),
  constraint notificacoes_denuncia_id_fkey foreign KEY (denuncia_id) references denuncias (id) on update CASCADE on delete CASCADE,
  constraint notificacoes_publicacao_id_fkey foreign KEY (publicacao_id) references publicacoes (id) on update CASCADE on delete CASCADE,
  constraint check_notificacao_origem check (
    (
      (
        (tipo = 'PUBLICACAO_NOVA'::text)
        and (publicacao_id is not null)
        and (denuncia_id is null)
      )
      or (
        (tipo = any (array['STATUS_DENUNCIA'::text, 'PUBLICACAO_REMOVIDA'::text]))
        and (denuncia_id is not null)
        and (publicacao_id is null)
      )
    )
  )
) TABLESPACE pg_default;

-- 6. Notificações-Usuários

create table if not exists public.notificacoes_usuarios (
  notificacao_id uuid not null,
  usuario_email text not null default ''::text,
  lida boolean not null default false,
  constraint notificacoes_usuarios_pkey primary key (notificacao_id, usuario_email),
  constraint notificacoes_usuarios_notificacao_id_fkey foreign KEY (notificacao_id) references notificacoes (id) on update CASCADE on delete CASCADE,
  constraint notificacoes_usuarios_usuario_email_fkey foreign KEY (usuario_email) references usuarios (email) on update CASCADE on delete CASCADE
) TABLESPACE pg_default;

-- Atualizações para bancos que já existiam antes da análise de denúncias
-- (mesmo conteúdo das migrations 20261126124730 e 20261127120000)

alter table public.denuncias add column if not exists resposta text null;
alter table public.denuncias add column if not exists analisada_em timestamp without time zone null;
alter table public.denuncias add column if not exists publicacao_ref uuid null;
alter table public.denuncias add column if not exists autor_publicacao text null;
alter table public.denuncias add column if not exists publicacao_criada_em timestamp without time zone null;

DO $$ BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'check_notificacao_origem'
          AND pg_get_constraintdef(oid) LIKE '%PUBLICACAO_REMOVIDA%'
    ) THEN
        ALTER TABLE public.notificacoes DROP CONSTRAINT IF EXISTS check_notificacao_origem;
        ALTER TABLE public.notificacoes ADD CONSTRAINT check_notificacao_origem CHECK (
            ((tipo = 'PUBLICACAO_NOVA'::text) AND (publicacao_id IS NOT NULL) AND (denuncia_id IS NULL))
            OR ((tipo = ANY (ARRAY['STATUS_DENUNCIA'::text, 'PUBLICACAO_REMOVIDA'::text])) AND (denuncia_id IS NOT NULL) AND (publicacao_id IS NULL))
        );
    END IF;
END $$;`
