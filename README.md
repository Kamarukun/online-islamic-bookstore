# Online Islamic Bookstore — Darul Ilmi

Fondasi aplikasi Next.js App Router untuk katalog buku Islam, pengalaman belanja, serta backend Supabase. Katalog awal memakai data fixture yang diberi batas jelas; transaksi eksternal belum dijalankan.

## Struktur utama

```text
src/
  app/                 App Router, halaman SSR, dan Route Handlers
  components/          Komponen UI katalog dan keranjang
  components/dashboard/ Shell dashboard, tabel, dialog konfirmasi, dan modul operasional
  features/catalog/    Skema validasi, model, query, dan fixture katalog
  features/dashboard/  Fixture dashboard berlabel [MOCK DATA]
  features/checkout/   Skema validasi request/respons checkout
  features/commerce/   Tier grosir, Koin Ilmu, DP, dan tarif mock
  components/book-detail/ Komponen detail buku, fihris, preview, ulasan
  components/checkout/   Form checkout dan ringkasan simulasi
  lib/                 Business logic commerce murni dan adapter mock
  lib/supabase/        Klien Supabase server/browser dan session guard
  lib/actions/         Server Actions auth, katalog, pesanan, kemitraan, dashboard
  providers/           State UI lintas halaman
  types/               Tipe domain commerce
tests/                 Uji unit business logic commerce
supabase/
  migrations/          Skema PostgreSQL, indeks, dan kebijakan RLS
  seed.sql             Katalog, varian, fihris, tier grosir, roadmap, dan kurikulum demo
scripts/
  seed-test-users.ts   Akun uji role untuk Supabase lokal
DEPLOYMENT_CHECKLIST.md  Checklist setup dan rilis
```

## Menjalankan lokal

1. `npm install`
2. Salin `.env.example` menjadi `.env.local`, lalu isi URL Supabase dan anon key. Lihat
   [DEPLOYMENT_CHECKLIST.md](./DEPLOYMENT_CHECKLIST.md) untuk variabel server-only dan urutan rilis.
3. Terapkan berurutan `supabase/migrations/202512070001_initial_schema.sql` lalu
   `supabase/migrations/202512070002_slice_d_integrations.sql` dan
   `supabase/migrations/202512070003_slice_e_public_learning_and_storage.sql` melalui Supabase CLI
   (`supabase db push`) atau SQL Editor.
4. Jalankan isi `supabase/seed.sql` melalui SQL Editor proyek (seed aman dijalankan
   ulang dan tidak mengatur ulang stok varian yang sudah berubah karena pesanan).
5. `npm run dev`, lalu buka `http://localhost:3000`.

`SUPABASE_SERVICE_ROLE_KEY` hanya digunakan oleh skrip seed akun uji dan tidak
boleh memakai awalan `NEXT_PUBLIC_`. Seed akun uji hanya menerima URL Supabase
loopback, `NODE_ENV` selain production, serta `DARUL_ILMI_SEED_TEST_USERS=true`.
Aktifkan flag itu hanya sementara, lalu jalankan `npm run seed:test-users`.
Skrip mencetak kata sandi acak untuk akun lokal setiap role terautentikasi;
role `guest` tidak memiliki akun Auth.

Supabase bersifat opsional bagi fallback fixture lokal. Atur `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY` di `.env.local`; jangan pernah menaruh service-role key di variabel `NEXT_PUBLIC_*`.

## Uji business logic dan RBAC

Jalankan `npm run test:commerce` untuk menguji harga grosir/mitra/bundle dan DP/pre-order, reservasi stok, Koin Ilmu, estimasi reguler/kargo, serta status eksplisit adapter mock. Jalankan `npm run test:rbac` untuk menguji matriks role dan akses rute dashboard. Mesin harga memakai satu sumber diskon per transaksi: harga grosir/mitra terverifikasi menggantikan diskon promo bundle, bukan menumpuk dengannya.

## Dashboard dan simulasi role lokal

Dashboard operasional tersedia pada `/dashboard`; akses per modul dibatasi oleh matriks `src/lib/rbac.ts`, diperiksa di `proxy.ts` dan diperiksa ulang di halaman server. Untuk menguji seluruh role secara lokal, tambahkan `DARUL_ILMI_DEV_ROLE_SWITCHER=true` ke `.env.local`, jalankan `npm run dev`, lalu buka `http://localhost:3000/dashboard`. Cookie simulasi hanya diterima ketika `NODE_ENV=development`, flag diaktifkan, dan host merupakan loopback. Jangan mengaktifkan flag ini pada server yang dapat diakses publik. Data operasional berlabel `[MOCK DATA]`; perubahan fixture tidak dipersistenkan.

## Slice E: learning, bundles, partnership, support

- `/roadmaps` dan `/curricula` menampilkan data publik Supabase; halaman detail menyediakan pembelian kitab individual atau seluruh paket. Bila Supabase belum dikonfigurasi, katalog pembelajaran memakai fixture lokal.
- `/bundles/custom` menghitung satu diskon paket melalui pricing engine dan menambahkan pilihannya ke keranjang lokal.
- `/partnerships` menerima pengajuan serta lampiran privat (maks. 5 MB, PDF/JPEG/PNG/WEBP) untuk akun terautentikasi. Bucket `partnership-docs` dibuat privat oleh migrasi Slice E. Mode simulasi hanya aktif di development pada loopback dan tidak menyimpan data.
- `/support` menyimpan tiket akun di Supabase dan membatasi riwayat berdasarkan RLS; mode tanpa Supabase hanya mensimulasikan tiket lokal.
- Jalankan `npm test` untuk unit test commerce/RBAC serta smoke test pencarian Arab/Latin dan akses dashboard.
- `SUPABASE_SERVICE_ROLE_KEY` tidak dibutuhkan aplikasi web dan hanya dibaca oleh skrip seed test lokal.

## Batas implementasi saat ini

- Halaman katalog dirender server-side; kontrol pencarian, filter, urutan, tampilan, dan keranjang lokal berfungsi di browser.
- `GET /api/books` memvalidasi query di server dengan Zod. Implementasi memakai fixture sampai repository Supabase dihubungkan.
- Proxy memvalidasi sesi Supabase dan role profil untuk rute terlindungi; migrasi SQL menyediakan trigger profil, RLS, serta RPC transaksi pesanan dan keputusan kemitraan. Tinjau/terapkan kedua migrasi di proyek Supabase sebelum menyimpan data produksi.
- Adapter pembayaran, notifikasi, dan pengiriman saat ini hanya `[MOCK / SANDBOX]`; tidak ada transaksi, pesan, atau booking ekspedisi eksternal yang dilakukan.
- Katalog dan checkout masih memiliki fixture/simulasi untuk menjaga fallback lokal; Server Actions Slice D menyediakan jalur tersimpan yang memerlukan sesi Supabase dan menjalankan RPC atomik. Pembayaran, notifikasi, dan pengiriman tetap sandbox sampai provider produksi dikonfigurasi.
- Tarif kirim dan kebijakan Koin Ilmu adalah nilai demo yang bisa diganti melalui konfigurasi di `src/features/commerce/policies.ts`.
- Reservasi stok adalah planner murni untuk validasi aturan; pencatatan stok aktual harus dilakukan atomik di backend/database saat checkout.
