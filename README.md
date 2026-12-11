# Keuangan BEM

Website pencatatan keuangan untuk bendahara BEM. Dibangun dengan **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, dan **Supabase** (database PostgreSQL, Auth Google, dan Row Level Security).

## Fitur

1. **Dashboard keuangan**: total anggaran, total pengeluaran, dan sisa kas, dihitung otomatis.
2. **Tambah anggaran**: mencatat dana baru yang masuk ke kas (bisa untuk kas umum atau acara tertentu).
3. **Tambah transaksi**: mencatat uang keluar beserta kategori dan acara terkait.
4. **Riwayat transaksi**: tanggal, keterangan, kategori, dan nominal, dengan filter per acara.
5. **Edit dan hapus transaksi**: memperbaiki catatan yang salah.
6. **Monitoring per acara**: anggaran, pengeluaran, sisa, dan persentase pemakaian dipisah per kegiatan.
7. **Login Google**: masuk dengan akun Google lewat Supabase Auth.

### Hak akses

| Peran | Bisa melihat data | Bisa menambah/ubah/hapus |
| --- | --- | --- |
| Bendahara (`role = bendahara`) | Ya | Ya |
| Anggota (`role = anggota`) | Ya | Tidak (mode lihat saja) |
| Akun baru (`status = menunggu`) | Tidak | Tidak |

Setiap login Google baru otomatis dibuat profilnya dengan `status = menunggu`. Akun tersebut baru bisa melihat data setelah disetujui bendahara. Keamanan ini ditegakkan di database lewat RLS, bukan hanya di tampilan.

## Struktur

```
app/
  login/                 halaman login Google
  auth/callback/         callback OAuth (menukar kode menjadi sesi)
  (app)/                 area yang butuh login
    page.tsx             dashboard
    anggaran/            daftar & form tambah anggaran
    transaksi/           riwayat, form tambah, edit (transaksi/[id]/edit)
    acara/               kelola acara & monitoring per acara
lib/
  supabase/              client Supabase (server & session)
  auth.ts                ambil profil pengguna, cek peran
  data.ts                query data (berjalan dengan sesi pengguna)
  summary.ts             perhitungan total & per acara (murni, teruji)
  form.ts                validasi input & format rupiah/tanggal
proxy.ts                 menyegarkan sesi & mengarahkan ke /login
supabase/schema.sql      skema tabel, RLS, dan trigger profil
```

## Menjalankan secara lokal

### 1. Buat project Supabase

1. Buat project baru di [supabase.com](https://supabase.com).
2. Buka **SQL Editor**, lalu jalankan seluruh isi file [`supabase/schema.sql`](supabase/schema.sql).

### 2. Aktifkan login Google

1. Di Google Cloud Console, buat **OAuth Client ID** (tipe *Web application*).
   - Authorized redirect URI: `https://<project-ref>.supabase.co/auth/v1/callback`
2. Di Supabase: **Authentication > Providers > Google**, aktifkan dan isi Client ID serta Client Secret.
3. Di Supabase: **Authentication > URL Configuration**, tambahkan ke *Redirect URLs*:
   - `http://localhost:3000/auth/callback`
   - `https://<domain-produksi>/auth/callback` (saat deploy)

### 3. Isi environment

```bash
cp .env.example .env.local
```

Isi `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY` dari **Project Settings > API**.

### 4. Jalankan

```bash
npm install
npm run dev
```

Buka <http://localhost:3000>.

## Menjadikan diri sendiri bendahara

Setelah login pertama dengan Google, akun Anda berstatus `menunggu`. Jalankan ini di **SQL Editor** (ganti emailnya):

```sql
update public.profiles
  set role = 'bendahara', status = 'aktif'
  where email = 'email-bendahara@contoh.ac.id';
```

Untuk menyetujui anggota lain:

```sql
update public.profiles set status = 'aktif' where email = 'anggota@contoh.ac.id';
```

## Deploy ke Vercel

1. Import repository ke Vercel.
2. Isi environment variable: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, dan `NEXT_PUBLIC_SITE_URL` (URL situs Anda).
3. Pastikan URL callback produksi sudah ditambahkan di Supabase (langkah 2.3).

## Catatan

- Data nominal disimpan sebagai bilangan bulat rupiah (`bigint`), tanpa desimal.
- Hapus acara hanya bisa dilakukan jika acara itu belum punya anggaran atau transaksi (`on delete restrict`), agar catatan keuangan tidak hilang diam-diam.
- Anggaran (dana masuk) bisa dihapus oleh bendahara dari halaman Anggaran. Mengubah anggaran masih dilakukan lewat Table Editor Supabase.
