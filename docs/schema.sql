-- setsnreps: schema da primeira entrega (Azure SQL / SQL Server 2022 ou superior)
-- Referência para a primeira migration. Explicações em architecture.md.
--
-- Convenções
--   ids         UUIDv7 gerados no cliente; o default é só rede de segurança
--   tempo       datetimeoffset, sempre gravado em UTC
--   medidas     valor e unidade como digitados; kg e metros são colunas geradas
--   version     sobe só em edição de conteúdo, pela API (conflito => 409)
--   row_ver     rowversion: muda sozinho em toda gravação da linha (cursor do sync);
--               ao gravar um agregado, a API sempre atualiza também a linha raiz
--   exclusão    lógica (deleted_at / archived_at), para o sync propagar
--   séries      sem tipo: strip set, drop set etc. são séries comuns a mais;
--               só o superset é sinalizado
--   cascata     só do agregado para as partes; users não apaga em cascata

create table users (
  id            uniqueidentifier not null default newid() primary key,
  email         nvarchar(254) collate Latin1_General_100_CI_AS not null
                constraint users_email_key unique,
  password_hash nvarchar(500) not null,
  failed_logins int not null default 0,
  locked_until  datetimeoffset(3), -- no banco porque o app reinicia ao ficar sem uso
  created_at    datetimeoffset(3) not null default sysutcdatetime(),
  updated_at    datetimeoffset(3) not null default sysutcdatetime()
);

create table sessions (
  id           uniqueidentifier not null default newid() primary key,
  user_id      uniqueidentifier not null references users(id),
  token_hash   binary(32) not null constraint sessions_token_key unique,
  device_name  nvarchar(60) not null,
  expires_at   datetimeoffset(3) not null,
  last_used_at datetimeoffset(3) not null default sysutcdatetime(),
  created_at   datetimeoffset(3) not null default sysutcdatetime(),
  index sessions_user_idx (user_id)
);

create table user_settings (
  user_id       uniqueidentifier not null primary key references users(id),
  locale        varchar(5) not null default 'pt-BR'
                constraint user_settings_locale check (locale in ('pt-BR','en-US')),
  theme         varchar(10) not null default 'system'
                constraint user_settings_theme check (theme in ('system','dark','light')),
  weight_unit   varchar(2) not null default 'kg'
                constraint user_settings_weight_unit check (weight_unit in ('kg','lb')),
  distance_unit varchar(2) not null default 'km'
                constraint user_settings_distance_unit check (distance_unit in ('km','mi')),
  updated_at    datetimeoffset(3) not null default sysutcdatetime(),
  row_ver       rowversion not null
);

-- Exercícios -----------------------------------------------------------------

create table exercises (
  id               uniqueidentifier not null default newid() primary key,
  user_id          uniqueidentifier references users(id), -- null = catálogo
  slug             varchar(120),                          -- só no catálogo; chave do seed
  measurement_type varchar(30) not null
                   constraint exercises_measurement check (measurement_type in (
    'weight_reps','reps_only','bodyweight_reps','bodyweight_assisted_reps',
    'duration','weight_duration','distance_duration','short_distance_weight')),
  equipment        varchar(20) not null
                   constraint exercises_equipment check (equipment in (
    'none','barbell','dumbbell','kettlebell','machine','smith_machine','cable',
    'cardio_machine','plate','resistance_band','suspension','other')),
  primary_muscle   varchar(20) not null,
  archived_at      datetimeoffset(3),
  version          int not null default 1,
  last_mutation_id uniqueidentifier,
  created_at       datetimeoffset(3) not null default sysutcdatetime(),
  updated_at       datetimeoffset(3) not null default sysutcdatetime(),
  row_ver          rowversion not null,
  constraint exercises_muscle_check check (primary_muscle in (
    'abdominals','shoulders','biceps','triceps','forearms','quadriceps','hamstrings',
    'calves','glutes','abductors','adductors','lats','upper_back','traps','lower_back',
    'chest','cardio','neck','full_body','other')),
  constraint exercises_catalog_has_slug check
    ((user_id is null and slug is not null) or (user_id is not null and slug is null)),
  index exercises_user_sync_idx (user_id, row_ver)
);
create unique index exercises_slug_key on exercises (slug) where slug is not null;

create table exercise_translations (
  exercise_id uniqueidentifier not null references exercises(id) on delete cascade,
  locale      varchar(5) not null
              constraint exercise_translations_locale check (locale in ('pt-BR','en-US')),
  name        nvarchar(120) not null
              constraint exercise_translations_name check (len(trim(name)) > 0),
  aliases     nvarchar(1000) not null default '[]'
              constraint exercise_translations_aliases check (isjson(aliases) = 1),
  primary key (exercise_id, locale)
);

create table exercise_muscles ( -- secundários
  exercise_id uniqueidentifier not null references exercises(id) on delete cascade,
  muscle      varchar(20) not null constraint exercise_muscles_check check (muscle in (
    'abdominals','shoulders','biceps','triceps','forearms','quadriceps','hamstrings',
    'calves','glutes','abductors','adductors','lats','upper_back','traps','lower_back',
    'chest','cardio','neck','full_body','other')),
  primary key (exercise_id, muscle)
);

-- Vídeo de execução escolhido pelo usuário, do catálogo ou próprio. Fica fora de
-- exercises para que atualizar o catálogo nunca apague um link corrigido.
create table exercise_videos (
  user_id     uniqueidentifier not null references users(id),
  exercise_id uniqueidentifier not null references exercises(id) on delete cascade,
  url         nvarchar(500) -- null = link removido
              constraint exercise_videos_https check (url like 'https://%'),
  updated_at  datetimeoffset(3) not null default sysutcdatetime(),
  row_ver     rowversion not null,
  primary key (user_id, exercise_id),
  index exercise_videos_exercise_idx (exercise_id),
  index exercise_videos_sync_idx (user_id, row_ver)
);

-- Planos e rotinas -----------------------------------------------------------

-- Rascunho: sem activated_at. Ativo: activated_at sem deactivated_at.
-- Desativado: com as duas datas, só para consulta.
create table training_plans (
  id                uniqueidentifier not null default newid() primary key,
  user_id           uniqueidentifier not null references users(id),
  title             nvarchar(80) not null
                    constraint training_plans_title check (len(trim(title)) > 0),
  position          int not null default 0,
  activated_at      datetimeoffset(3),
  deactivated_at    datetimeoffset(3),
  version           int not null default 1,
  last_mutation_id  uniqueidentifier,
  updated_by_device nvarchar(60),
  deleted_at        datetimeoffset(3),
  created_at        datetimeoffset(3) not null default sysutcdatetime(),
  updated_at        datetimeoffset(3) not null default sysutcdatetime(),
  row_ver           rowversion not null,
  constraint training_plans_id_user_key unique (id, user_id),
  constraint training_plans_period check
    (deactivated_at is null or (activated_at is not null and deactivated_at >= activated_at)),
  constraint training_plans_delete_only_draft check (deleted_at is null or activated_at is null),
  index training_plans_user_sync_idx (user_id, row_ver)
);
create unique index training_plans_one_active on training_plans (user_id)
  where activated_at is not null and deactivated_at is null;

create table routines (
  id                uniqueidentifier not null default newid() primary key,
  user_id           uniqueidentifier not null references users(id),
  plan_id           uniqueidentifier, -- null = rotina avulsa
  -- Igual ao id na rotina original. A cópia de um plano herda o valor, e por isso
  -- os valores anteriores continuam aparecendo.
  lineage_id        uniqueidentifier not null,
  title             nvarchar(120) not null
                    constraint routines_title check (len(trim(title)) > 0),
  position          int not null default 0,
  archived_at       datetimeoffset(3), -- rotina com treino é arquivada, nunca excluída
  version           int not null default 1,
  last_mutation_id  uniqueidentifier,
  updated_by_device nvarchar(60),
  deleted_at        datetimeoffset(3),
  created_at        datetimeoffset(3) not null default sysutcdatetime(),
  updated_at        datetimeoffset(3) not null default sysutcdatetime(),
  row_ver           rowversion not null,
  constraint routines_id_user_key unique (id, user_id),
  constraint routines_plan_fk foreign key (plan_id, user_id)
    references training_plans (id, user_id),
  index routines_user_sync_idx (user_id, row_ver),
  index routines_plan_idx (plan_id, user_id),
  index routines_lineage_idx (lineage_id)
);

create table routine_exercises (
  id             uniqueidentifier not null default newid() primary key,
  routine_id     uniqueidentifier not null references routines(id) on delete cascade,
  exercise_id    uniqueidentifier not null references exercises(id),
  position       int not null constraint routine_exercises_position check (position >= 0),
  superset_group smallint, -- mesmo número em exercícios vizinhos = superset
  notes          nvarchar(2000),
  constraint routine_exercises_position_key unique (routine_id, position),
  index routine_exercises_exercise_idx (exercise_id)
);

create table routine_sets (
  id                  uniqueidentifier not null default newid() primary key,
  routine_exercise_id uniqueidentifier not null references routine_exercises(id) on delete cascade,
  position            int not null constraint routine_sets_position check (position >= 0),
  weight_value        decimal(7,2) constraint routine_sets_weight check (weight_value >= 0),
  weight_unit         varchar(2) constraint routine_sets_weight_unit check (weight_unit in ('kg','lb')),
  weight_kg           as cast(case weight_unit when 'lb' then weight_value * 0.45359237
                                               when 'kg' then weight_value end
                              as decimal(18,8)) persisted,
  reps                int constraint routine_sets_reps check (reps between 0 and 9999),
  duration_seconds    int constraint routine_sets_duration check (duration_seconds >= 0),
  distance_value      decimal(9,3) constraint routine_sets_distance check (distance_value >= 0),
  distance_unit       varchar(2) constraint routine_sets_distance_unit check (distance_unit in ('m','km','mi')),
  distance_meters     as cast(case distance_unit when 'mi' then distance_value * 1609.344
                                                 when 'km' then distance_value * 1000
                                                 when 'm'  then distance_value end
                              as decimal(18,6)) persisted,
  constraint routine_sets_position_key unique (routine_exercise_id, position),
  constraint routine_sets_weight_pair check
    ((weight_value is null and weight_unit is null) or (weight_value is not null and weight_unit is not null)),
  constraint routine_sets_distance_pair check
    ((distance_value is null and distance_unit is null) or (distance_value is not null and distance_unit is not null))
);

-- Treinos --------------------------------------------------------------------
-- Só treino finalizado chega aqui, e só com as séries feitas. O treino em
-- andamento vive no IndexedDB do aparelho.

create table workouts (
  id               uniqueidentifier not null default newid() primary key,
  user_id          uniqueidentifier not null references users(id),
  plan_id          uniqueidentifier, -- null = rotina avulsa ou treino livre
  routine_id       uniqueidentifier, -- null = treino livre
  plan_title       nvarchar(80),     -- nomes do dia; não mudam depois
  routine_title    nvarchar(120),
  title            nvarchar(120) not null
                   constraint workouts_title check (len(trim(title)) > 0),
  notes            nvarchar(2000),
  started_at       datetimeoffset(3) not null,
  ended_at         datetimeoffset(3) not null,
  time_zone        varchar(64) not null, -- IANA; define em que dia o treino cai
  version          int not null default 1,
  last_mutation_id uniqueidentifier,
  deleted_at       datetimeoffset(3),
  created_at       datetimeoffset(3) not null default sysutcdatetime(),
  updated_at       datetimeoffset(3) not null default sysutcdatetime(),
  row_ver          rowversion not null,
  constraint workouts_ends_after_start check (ended_at >= started_at),
  constraint workouts_plan_snapshot check
    ((plan_id is null and plan_title is null) or (plan_id is not null and plan_title is not null)),
  constraint workouts_routine_snapshot check
    ((routine_id is null and routine_title is null) or (routine_id is not null and routine_title is not null)),
  constraint workouts_plan_fk foreign key (plan_id, user_id)
    references training_plans (id, user_id),
  constraint workouts_routine_fk foreign key (routine_id, user_id)
    references routines (id, user_id),
  index workouts_user_sync_idx (user_id, row_ver),
  index workouts_user_started_idx (user_id, started_at desc) where deleted_at is null,
  index workouts_plan_idx (plan_id, user_id),
  index workouts_routine_idx (routine_id, user_id)
);

create table workout_exercises (
  id             uniqueidentifier not null default newid() primary key,
  workout_id     uniqueidentifier not null references workouts(id) on delete cascade,
  exercise_id    uniqueidentifier not null references exercises(id),
  position       int not null constraint workout_exercises_position check (position >= 0),
  superset_group smallint, -- mesmo número em exercícios vizinhos = superset
  notes          nvarchar(2000),
  constraint workout_exercises_position_key unique (workout_id, position),
  index workout_exercises_exercise_idx (exercise_id)
);

create table workout_sets (
  id                  uniqueidentifier not null default newid() primary key,
  workout_exercise_id uniqueidentifier not null references workout_exercises(id) on delete cascade,
  -- Posição na tela do treino. Pode ter falhas: série não feita não é salva, e
  -- manter o número preserva o valor anterior de cada posição.
  position            int not null constraint workout_sets_position check (position >= 0),
  weight_value        decimal(7,2) constraint workout_sets_weight check (weight_value >= 0),
  weight_unit         varchar(2) constraint workout_sets_weight_unit check (weight_unit in ('kg','lb')),
  weight_kg           as cast(case weight_unit when 'lb' then weight_value * 0.45359237
                                               when 'kg' then weight_value end
                              as decimal(18,8)) persisted,
  reps                int constraint workout_sets_reps check (reps between 0 and 9999),
  duration_seconds    int constraint workout_sets_duration check (duration_seconds >= 0),
  distance_value      decimal(9,3) constraint workout_sets_distance check (distance_value >= 0),
  distance_unit       varchar(2) constraint workout_sets_distance_unit check (distance_unit in ('m','km','mi')),
  distance_meters     as cast(case distance_unit when 'mi' then distance_value * 1609.344
                                                 when 'km' then distance_value * 1000
                                                 when 'm'  then distance_value end
                              as decimal(18,6)) persisted,
  completed_at        datetimeoffset(3) not null,
  constraint workout_sets_position_key unique (workout_exercise_id, position),
  constraint workout_sets_weight_pair check
    ((weight_value is null and weight_unit is null) or (weight_value is not null and weight_unit is not null)),
  constraint workout_sets_distance_pair check
    ((distance_value is null and distance_unit is null) or (distance_value is not null and distance_unit is not null))
);

-- Sync -----------------------------------------------------------------------
-- O cursor é o rowversion. Uma gravação pode reservar um número e confirmar
-- depois de outra com número maior; por isso a leitura vai só até
-- min_active_rowversion(), que exclui o que ainda não confirmou:
--
--   declare @limite binary(8) = min_active_rowversion();
--   select ... where user_id = @u and row_ver >= @cursor and row_ver < @limite;
--   -- o próximo cursor é @limite
--
-- Cursor maior que @limite indica banco restaurado de backup: sincronizar do zero.
