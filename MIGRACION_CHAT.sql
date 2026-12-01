-- TIEN GAMES: atención humana por usuario + encuesta
-- Esta migración ya fue aplicada al proyecto Supabase conectado.
-- Se conserva aquí como respaldo/documentación.

create table if not exists public.chat_atenciones (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  advisor_id uuid references auth.users(id) on delete set null,
  status text not null default 'active' check (status in ('active','survey_pending','closed')),
  requested_at timestamptz not null default now(),
  finished_at timestamptz,
  rating smallint check (rating between 1 and 5),
  resolved text check (resolved in ('yes','partial','no')),
  comment text check (char_length(comment) <= 2000),
  survey_at timestamptz
);
-- El resto de funciones, políticas RLS e integración con bot_chat()
-- ya están aplicadas en Supabase. No hace falta volver a ejecutar.
