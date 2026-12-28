-- setsnreps: schema da etapa 1 (PostgreSQL 15 ou superior)
-- Referência para a primeira migration. Explicações em architecture.md.
--
-- Convenções
--   ids         UUIDv7 gerados no cliente; o default é só rede de segurança
--   tempo       timestamptz em UTC
--   medidas     valor e unidade como digitados; kg e metros são colunas geradas
--   version     sobe só em edição de conteúdo, pela API (conflito => 409)
--   sync_seq    sobe em toda gravação, por trigger (cursor do sync)
--   exclusão    lógica (deleted_at / archived_at), para o sync propagar
--   séries      sem tipo: strip set, drop set etc. são séries comuns a mais;
--               só o superset é sinalizado
--   descanso    não é registrado; entra em migration se houver app nativo

create table users (
  id            uuid primary key default gen_random_uuid(),
  email         text not null,
  password_hash text not null,
  sync_seq      bigint not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create unique index users_email_key on users (lower(email));

create table sessions (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references users(id) on delete cascade,
  token_hash   bytea not null unique,
  expires_at   timestamptz not null,
  last_used_at timestamptz not null default now(),
  created_at   timestamptz not null default now()
);
create index sessions_user_idx on sessions (user_id);

create table user_settings (
  user_id               uuid primary key references users(id) on delete cascade,
  locale                text not null default 'pt-BR' check (locale in ('pt-BR','en-US')),
  theme                 text not null default 'system'
                        check (theme in ('system','nord-dark','nord-light')),
  weight_unit           text not null default 'kg' check (weight_unit in ('kg','lb')),
  distance_unit         text not null default 'km' check (distance_unit in ('km','mi')),
  previous_values_scope text not null default 'any_workout'
                        check (previous_values_scope in ('any_workout','same_routine')),
  show_rpe              boolean not null default false,
  sync_seq              bigint not null default 0,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);

-- Exercícios -----------------------------------------------------------------

create table exercises (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid references users(id) on delete cascade, -- null = catálogo
  slug             text unique,                                 -- só no catálogo; chave do seed
  measurement_type text not null check (measurement_type in (
    'weight_reps','reps_only','bodyweight_reps','bodyweight_assisted_reps',
    'duration','weight_duration','distance_duration','short_distance_weight')),
  equipment        text not null check (equipment in (
    'none','barbell','dumbbell','kettlebell','machine','smith_machine','cable',
    'cardio_machine','plate','resistance_band','suspension','other')),
  primary_muscle   text not null,
  archived_at      timestamptz,
  version          int not null default 1,
  last_mutation_id uuid,
  sync_seq         bigint not null default 0,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  constraint exercises_muscle_check check (primary_muscle in (
    'abdominals','shoulders','biceps','triceps','forearms','quadriceps','hamstrings',
    'calves','glutes','abductors','adductors','lats','upper_back','traps','lower_back',
    'chest','cardio','neck','full_body','other')),
  constraint exercises_catalog_has_slug check ((user_id is null) = (slug is not null))
);
create index exercises_user_sync_idx on exercises (user_id, sync_seq);

create table exercise_translations (
  exercise_id  uuid not null references exercises(id) on delete cascade,
  locale       text not null check (locale in ('pt-BR','en-US')),
  name         text not null check (length(btrim(name)) between 1 and 120),
  instructions text,
  aliases      text[] not null default '{}',
  primary key (exercise_id, locale)
);

create table exercise_muscles ( -- secundários
  exercise_id uuid not null references exercises(id) on delete cascade,
  muscle      text not null check (muscle in (
    'abdominals','shoulders','biceps','triceps','forearms','quadriceps','hamstrings',
    'calves','glutes','abductors','adductors','lats','upper_back','traps','lower_back',
    'chest','cardio','neck','full_body','other')),
  primary key (exercise_id, muscle)
);

create table exercise_media (
  id          uuid primary key default gen_random_uuid(),
  exercise_id uuid not null references exercises(id) on delete cascade,
  kind        text not null check (kind in ('animation','image')),
  path        text not null,   -- relativo a /media
  poster_path text,
  source      text not null,   -- 'user', 'repdb', 'wger', ...
  license     text,
  attribution text,
  created_at  timestamptz not null default now(),
  constraint exercise_media_third_party_licensed check (source = 'user' or license is not null),
  unique (exercise_id, kind)
);

-- Rotinas --------------------------------------------------------------------

create table training_plans ( -- agrupa rotinas, ex.: "ABCDE" com as rotinas A a E; no Hevy, "pasta"
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null references users(id) on delete cascade,
  title            text not null check (length(btrim(title)) between 1 and 80),
  position         int not null default 0,
  version          int not null default 1,
  last_mutation_id uuid,
  sync_seq         bigint not null default 0,
  deleted_at       timestamptz,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  unique (id, user_id)
);
create index training_plans_user_sync_idx on training_plans (user_id, sync_seq);

create table routines (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null references users(id) on delete cascade,
  plan_id          uuid, -- null = "Rotinas avulsas"
  title            text not null check (length(btrim(title)) between 1 and 120),
  position         int not null default 0,
  version          int not null default 1,
  last_mutation_id uuid,
  sync_seq         bigint not null default 0,
  deleted_at       timestamptz,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  unique (id, user_id),
  foreign key (plan_id, user_id) references training_plans (id, user_id)
    on delete set null (plan_id)
);
create index routines_user_sync_idx on routines (user_id, sync_seq);
create index routines_plan_idx on routines (plan_id, user_id);

create table routine_exercises (
  id             uuid primary key default gen_random_uuid(),
  routine_id     uuid not null references routines(id) on delete cascade,
  exercise_id    uuid not null references exercises(id) on delete restrict,
  position       int not null check (position >= 0),
  superset_group smallint, -- mesmo número em exercícios vizinhos = superset
  notes          text,
  unique (routine_id, position)
);
create index routine_exercises_exercise_idx on routine_exercises (exercise_id);

create table routine_sets (
  id                  uuid primary key default gen_random_uuid(),
  routine_exercise_id uuid not null references routine_exercises(id) on delete cascade,
  position            int not null check (position >= 0),
  weight_value        numeric(7,2) check (weight_value >= 0),
  weight_unit         text check (weight_unit in ('kg','lb')),
  weight_kg           numeric generated always as
                      (case weight_unit when 'lb' then weight_value * 0.45359237
                                        when 'kg' then weight_value end) stored,
  reps                int check (reps between 0 and 9999),
  rep_min             int check (rep_min between 1 and 9999),
  rep_max             int check (rep_max between 1 and 9999),
  duration_seconds    int check (duration_seconds >= 0),
  distance_value      numeric(9,3) check (distance_value >= 0),
  distance_unit       text check (distance_unit in ('m','km','mi')),
  distance_meters     numeric generated always as
                      (case distance_unit when 'mi' then distance_value * 1609.344
                                          when 'km' then distance_value * 1000
                                          when 'm'  then distance_value end) stored,
  unique (routine_exercise_id, position),
  constraint routine_sets_weight_pair   check ((weight_value is null) = (weight_unit is null)),
  constraint routine_sets_distance_pair check ((distance_value is null) = (distance_unit is null)),
  constraint routine_sets_rep_range     check ((rep_min is null) = (rep_max is null) and rep_min <= rep_max),
  constraint routine_sets_reps_or_range check (reps is null or rep_min is null)
);

-- Treinos --------------------------------------------------------------------
-- Só treino finalizado chega aqui. O treino em andamento vive no IndexedDB do aparelho.

create table workouts (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null references users(id) on delete cascade,
  routine_id       uuid,
  title            text not null check (length(btrim(title)) between 1 and 120),
  notes            text,
  started_at       timestamptz not null,
  ended_at         timestamptz not null,
  time_zone        text not null, -- IANA; define em que dia o treino cai
  version          int not null default 1,
  last_mutation_id uuid,
  sync_seq         bigint not null default 0,
  deleted_at       timestamptz,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  constraint workouts_ends_after_start check (ended_at >= started_at),
  foreign key (routine_id, user_id) references routines (id, user_id)
    on delete set null (routine_id)
);
create index workouts_user_sync_idx on workouts (user_id, sync_seq);
create index workouts_user_started_idx on workouts (user_id, started_at desc) where deleted_at is null;
create index workouts_routine_idx on workouts (routine_id, user_id);

create table workout_exercises (
  id             uuid primary key default gen_random_uuid(),
  workout_id     uuid not null references workouts(id) on delete cascade,
  exercise_id    uuid not null references exercises(id) on delete restrict,
  position       int not null check (position >= 0),
  superset_group smallint, -- mesmo número em exercícios vizinhos = superset
  notes          text,
  unique (workout_id, position)
);
create index workout_exercises_exercise_idx on workout_exercises (exercise_id);

create table workout_sets (
  id                  uuid primary key default gen_random_uuid(),
  workout_exercise_id uuid not null references workout_exercises(id) on delete cascade,
  position            int not null check (position >= 0),
  weight_value        numeric(7,2) check (weight_value >= 0),
  weight_unit         text check (weight_unit in ('kg','lb')),
  weight_kg           numeric generated always as
                      (case weight_unit when 'lb' then weight_value * 0.45359237
                                        when 'kg' then weight_value end) stored,
  reps                int check (reps between 0 and 9999),
  duration_seconds    int check (duration_seconds >= 0),
  distance_value      numeric(9,3) check (distance_value >= 0),
  distance_unit       text check (distance_unit in ('m','km','mi')),
  distance_meters     numeric generated always as
                      (case distance_unit when 'mi' then distance_value * 1609.344
                                          when 'km' then distance_value * 1000
                                          when 'm'  then distance_value end) stored,
  rpe                 numeric(3,1) check (rpe between 1 and 10 and rpe * 2 = trunc(rpe * 2)),
  completed_at        timestamptz, -- null = série não feita
  unique (workout_exercise_id, position),
  constraint workout_sets_weight_pair   check ((weight_value is null) = (weight_unit is null)),
  constraint workout_sets_distance_pair check ((distance_value is null) = (distance_unit is null))
);

-- Sync -----------------------------------------------------------------------
-- O contador fica na linha do usuário, e não em uma sequence, de propósito: o
-- lock da linha faz as gravações do mesmo usuário confirmarem na ordem do
-- número. Com sequence, um aparelho poderia avançar o cursor e perder uma linha
-- de número menor confirmada depois.

create function bump_sync_seq() returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  if new.user_id is not null then
    update users set sync_seq = sync_seq + 1 where id = new.user_id
      returning sync_seq into new.sync_seq;
  end if;
  return new;
end $$;

create trigger user_settings_sync   before insert or update on user_settings
  for each row execute function bump_sync_seq();
create trigger exercises_sync       before insert or update on exercises
  for each row execute function bump_sync_seq();
create trigger training_plans_sync before insert or update on training_plans
  for each row execute function bump_sync_seq();
create trigger routines_sync        before insert or update on routines
  for each row execute function bump_sync_seq();
create trigger workouts_sync        before insert or update on workouts
  for each row execute function bump_sync_seq();
