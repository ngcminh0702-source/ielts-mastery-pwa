-- ============================================================
-- IELTS Mastery 6.5 PWA — Supabase PostgreSQL Schema
-- Hướng dẫn: Copy toàn bộ nội dung file này vào Supabase -> SQL Editor -> Run
-- ============================================================

-- 1. Bảng lưu tiến độ học tập & Pomodoro
create table if not exists public.user_progress (
  sync_code text primary key,
  current_stage integer not null default 1,
  start_date date not null default current_date,
  completed_days jsonb not null default '[]'::jsonb,
  pomodoro_sessions jsonb not null default '[]'::jsonb,
  total_minutes integer not null default 0,
  updated_at timestamptz not null default now()
);

-- 2. Bảng lưu thẻ ôn tập ngắt quãng 1-3-7-14-30 ngày (SRS)
create table if not exists public.srs_items (
  id text not null,
  sync_code text not null,
  type text not null check (type in ('vocab', 'phrasal', 'grammar')),
  front text not null,
  back text not null,
  example text default '',
  structure_note text default '',
  step_index integer not null default 0,
  next_review_date date not null default current_date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (id, sync_code)
);

-- 3. Bảng lưu bộ nhớ đệm dịch thông minh (translationCache)
create table if not exists public.translation_cache (
  normalized_key text not null,
  sync_code text not null,
  original_text text not null,
  translation text not null,
  structure_analysis text not null default '',
  vocab_notes text not null default '',
  created_at timestamptz not null default now(),
  primary key (normalized_key, sync_code)
);

-- 4. Bảng lưu sổ tay lỗi sai Reading & Listening (Error Log)
create table if not exists public.error_logs (
  id text not null,
  sync_code text not null,
  skill text not null check (skill in ('Reading', 'Listening')),
  error_type text not null,
  source text not null default '',
  note text not null,
  fix_strategy text not null default '',
  created_at timestamptz not null default now(),
  primary key (id, sync_code)
);

-- Index tối ưu truy vấn theo sync_code
create index if not exists idx_srs_items_sync on public.srs_items (sync_code, next_review_date);
create index if not exists idx_translation_cache_sync on public.translation_cache (sync_code);
create index if not exists idx_error_logs_sync on public.error_logs (sync_code);

-- Bật Row Level Security (RLS) với policy mở cho ứng dụng cá nhân dùng sync_code
-- (Để bảo mật hơn, bạn có thể đổi sang dùng Supabase Auth nếu muốn)
alter table public.user_progress enable row level security;
alter table public.srs_items enable row level security;
alter table public.translation_cache enable row level security;
alter table public.error_logs enable row level security;

drop policy if exists "Allow all via anon key for personal sync" on public.user_progress;
drop policy if exists "Allow all via anon key for personal sync" on public.srs_items;
drop policy if exists "Allow all via anon key for personal sync" on public.translation_cache;
drop policy if exists "Allow all via anon key for personal sync" on public.error_logs;

create policy "Allow all via anon key for personal sync" on public.user_progress for all using (true) with check (true);
create policy "Allow all via anon key for personal sync" on public.srs_items for all using (true) with check (true);
create policy "Allow all via anon key for personal sync" on public.translation_cache for all using (true) with check (true);
create policy "Allow all via anon key for personal sync" on public.error_logs for all using (true) with check (true);

-- Cấp quyền truy cập bảng cho role anon & authenticated
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.user_progress to anon, authenticated;
grant select, insert, update, delete on public.srs_items to anon, authenticated;
grant select, insert, update, delete on public.translation_cache to anon, authenticated;
grant select, insert, update, delete on public.error_logs to anon, authenticated;
