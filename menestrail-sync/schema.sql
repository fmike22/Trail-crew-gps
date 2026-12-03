-- Projet Supabase dédié Ménestrail seulement. Ne pas exécuter dans TRAIL CREW GPS, Peloton ou FMTR.
create table public.menestrail_passages (
  km smallint not null check (km between 2 and 56 and km % 2 = 0),
  runner_id text not null check (runner_id in ('gurvan','tom','romain')),
  observed_at timestamptz not null default now(),
  reported_by text not null default 'accompagnateur' check (char_length(reported_by) between 1 and 36),
  updated_at timestamptz not null default now(),
  primary key (km, runner_id)
);
alter table public.menestrail_passages enable row level security;
revoke all on public.menestrail_passages from public, anon, authenticated;
grant select on public.menestrail_passages to anon, authenticated;
create policy menestrail_public_read on public.menestrail_passages
  for select to anon, authenticated using (true);
-- Pas de politique INSERT/UPDATE/DELETE publique : écriture uniquement
-- via une fonction Edge validant une clef confidentielle côté serveur.
-- Activer Supabase Realtime sur la table dans une base neuve uniquement :
alter publication supabase_realtime add table public.menestrail_passages;
-- Aucune donnée personnelle de géolocalisation des coureurs n'est stockée.
