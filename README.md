# Main-yuk

Game edukasi dan karya guru Indonesia di [main-yuk.my.id](https://main-yuk.my.id).

**Stack:** Next.js 14 (App Router) · TypeScript · Tailwind CSS · Neon Postgres · iron-session · Vercel

## Menjalankan

```bash
npm install
cp .env.example .env.local   # lalu isi
npm run dev
```

Skema database ada di `supabase/*.sql` (nama folder lama; dijalankan di Neon SQL Editor). Mulai dari `schema.sql`, lalu file lain menurut tahunnya.

## Struktur

- `app/(public)/`: halaman publik, Ruang Guru (`guru/`), dan ruang Mabar
- `app/admin/`: dasbor admin; semua perubahan data lewat `actions.ts`
- `app/game/[slug]/`: bingkai pemutar game
- `app/api/ruang/`, `app/api/guru/ruang/`: Mabar Online (polling)
- `public/games/<slug>/`: tiap game berupa HTML mandiri; kode bersama di `_shared/`
- `lib/games.ts`: daftar game. Sampul butuh `cover.webp` (kartu) dan `cover.jpg` (pratinjau tautan)

## Aturan penting

- Halaman publik di-cache 1 jam (ISR). Aksi admin yang mengubah data publik wajib memanggil `segarkanPublik()`.
- Query untuk halaman publik menyebut kolomnya satu per satu. Jangan `SELECT *`: tabel `media` menyimpan nomor WA guru.
- Branch `claude/*` tidak di-deploy; situs tayang dari `main`.
