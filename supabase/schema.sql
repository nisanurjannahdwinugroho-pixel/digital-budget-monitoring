-- =============================================================
-- Keuangan BEM — skema database Supabase
-- Jalankan seluruh file ini di Supabase Dashboard > SQL Editor.
-- Aman dijalankan ulang (idempotent) untuk sebagian besar objek.
-- =============================================================

-- ---------- Tabel ----------

-- Profil pengguna. Dibuat otomatis saat ada login Google baru (lihat trigger di bawah).
-- status 'menunggu' = belum disetujui bendahara, tidak bisa melihat data keuangan.
create table if not exists public.profiles (
  id         uuid primary key references auth.users (id) on delete cascade,
  email      text,
  nama       text,
  role       text not null default 'anggota' check (role in ('bendahara', 'anggota')),
  status     text not null default 'menunggu' check (status in ('menunggu', 'aktif')),
  created_at timestamptz not null default now()
);

-- Acara/kegiatan BEM. Setiap anggaran & transaksi bisa dikaitkan ke satu acara.
create table if not exists public.events (
  id         uuid primary key default gen_random_uuid(),
  nama       text not null check (length(trim(nama)) > 0),
  deskripsi  text,
  tanggal    date,
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

-- Dana masuk ke kas. event_id NULL = kas umum.
create table if not exists public.anggaran (
  id         uuid primary key default gen_random_uuid(),
  tanggal    date not null default current_date,
  keterangan text not null check (length(trim(keterangan)) > 0),
  jumlah     bigint not null check (jumlah > 0),
  event_id   uuid references public.events (id) on delete restrict,
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

-- Pengeluaran (uang keluar). event_id NULL = kas umum.
create table if not exists public.transaksi (
  id         uuid primary key default gen_random_uuid(),
  tanggal    date not null default current_date,
  keterangan text not null check (length(trim(keterangan)) > 0),
  kategori   text not null check (kategori in (
               'Konsumsi', 'Perlengkapan', 'Transportasi', 'Publikasi',
               'Sewa Tempat', 'Honor', 'Lainnya')),
  nominal    bigint not null check (nominal > 0),
  event_id   uuid references public.events (id) on delete restrict,
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists anggaran_event_idx  on public.anggaran (event_id);
create index if not exists transaksi_event_idx on public.transaksi (event_id);
create index if not exists transaksi_tanggal_idx on public.transaksi (tanggal desc);

-- ---------- Fungsi bantu (SECURITY DEFINER agar tidak rekursi lewat RLS profiles) ----------

create or replace function public.is_active_member()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and status = 'aktif'
  );
$$;

create or replace function public.is_bendahara()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and status = 'aktif' and role = 'bendahara'
  );
$$;

revoke execute on function public.is_active_member() from public, anon;
revoke execute on function public.is_bendahara() from public, anon;
grant execute on function public.is_active_member() to authenticated;
grant execute on function public.is_bendahara() to authenticated;

-- ---------- Trigger: profil otomatis saat signup ----------

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, nama)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', new.email)
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Trigger updated_at untuk transaksi
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists transaksi_set_updated_at on public.transaksi;
create trigger transaksi_set_updated_at
  before update on public.transaksi
  for each row execute function public.set_updated_at();

-- ---------- Hak akses tabel (GRANT) ----------
-- Supabase tidak selalu memberi privilege tabel otomatis. Tanpa GRANT ini, user
-- yang sudah login mendapat "permission denied". RLS di bawah tetap yang membatasi baris.
-- anon sengaja tidak diberi akses apa pun.

grant usage on schema public to authenticated;
grant select on public.profiles to authenticated;
grant select, insert, update, delete on public.events, public.anggaran, public.transaksi to authenticated;
grant usage, select on all sequences in schema public to authenticated;

-- ---------- Row Level Security ----------

alter table public.profiles  enable row level security;
alter table public.events    enable row level security;
alter table public.anggaran  enable row level security;
alter table public.transaksi enable row level security;

-- profiles: setiap user bisa membaca profilnya sendiri (dibutuhkan untuk cek status);
-- bendahara aktif bisa membaca semua profil.
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select to authenticated
  using (id = auth.uid());

drop policy if exists "profiles_select_bendahara" on public.profiles;
create policy "profiles_select_bendahara" on public.profiles
  for select to authenticated
  using (public.is_bendahara());

-- Tidak ada policy INSERT/UPDATE/DELETE untuk profiles: role & status hanya diubah
-- lewat SQL Editor / Table Editor oleh pemilik proyek.

-- events
drop policy if exists "events_select" on public.events;
create policy "events_select" on public.events
  for select to authenticated using (public.is_active_member());

drop policy if exists "events_write" on public.events;
create policy "events_write" on public.events
  for all to authenticated
  using (public.is_bendahara()) with check (public.is_bendahara());

-- anggaran
drop policy if exists "anggaran_select" on public.anggaran;
create policy "anggaran_select" on public.anggaran
  for select to authenticated using (public.is_active_member());

drop policy if exists "anggaran_write" on public.anggaran;
create policy "anggaran_write" on public.anggaran
  for all to authenticated
  using (public.is_bendahara()) with check (public.is_bendahara());

-- transaksi
drop policy if exists "transaksi_select" on public.transaksi;
create policy "transaksi_select" on public.transaksi
  for select to authenticated using (public.is_active_member());

drop policy if exists "transaksi_write" on public.transaksi;
create policy "transaksi_write" on public.transaksi
  for all to authenticated
  using (public.is_bendahara()) with check (public.is_bendahara());

-- ---------- Menjadikan diri sendiri bendahara (jalankan sekali, ganti emailnya) ----------
-- update public.profiles
--   set role = 'bendahara', status = 'aktif'
--   where email = 'email-bendahara@contoh.ac.id';
--
-- Untuk menyetujui anggota lain:
-- update public.profiles set status = 'aktif' where email = 'anggota@contoh.ac.id';
