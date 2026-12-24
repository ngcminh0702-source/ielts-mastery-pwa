-- ============================================================
-- IELTS Mastery: bảng thêm cho phần đồng bộ bài viết, nhật ký học,
-- tiến độ nghe thêm và nối âm. CHỈ THÊM BẢNG MỚI, không đụng 4 bảng cũ.
-- Cách dùng: Supabase -> SQL Editor -> dán cả file này -> Run.
-- Chưa chạy file này thì web vẫn dùng bình thường, chỉ là phần trên nằm ở từng máy.
--
-- Lưu ý: quyền truy cập giống 4 bảng cũ, tức là ai có anon key của dự án này
-- thì đọc được cả bài viết. Đừng đưa anon key cho người khác.
-- ============================================================
create table if not exists public.study_store (
  sync_code text not null,
  key text not null check (key like 'ielts\_v2\_%'),
  value text not null,
  updated_at timestamptz not null default now(),
  primary key (sync_code, key)
);

alter table public.study_store enable row level security;
drop policy if exists "Allow all via anon key for personal sync" on public.study_store;
create policy "Allow all via anon key for personal sync" on public.study_store for all using (true) with check (true);
grant select, insert, update, delete on public.study_store to anon, authenticated;
