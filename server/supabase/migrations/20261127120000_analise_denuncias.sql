-- Análise de denúncias pelo moderador (CA)

-- Data em que o moderador analisou a denúncia ("Data da decisão")
alter table public.denuncias
  add column if not exists analisada_em timestamp without time zone null;

-- Cópia de dados da publicação, salva no momento da decisão. Quando a denúncia é acolhida
-- a publicação é apagada e, sem isso, o histórico perderia o autor, a data de publicação
-- e o agrupamento (publicacao_id vira null ao apagar).
alter table public.denuncias
  add column if not exists publicacao_ref uuid null,
  add column if not exists autor_publicacao text null,
  add column if not exists publicacao_criada_em timestamp without time zone null;

-- Novo tipo de notificação: avisa o autor que a publicação foi removida
alter table public.notificacoes drop constraint if exists check_notificacao_origem;

alter table public.notificacoes add constraint check_notificacao_origem check (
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
);
