# Leaderboard — Design

## Intent

Leaderboard per course bisa dilihat semua pengguna yang sudah login
(admin, teacher, student), memakai data yang sudah disediakan backend.

## Goals

- Halaman leaderboard per course dengan pemilih course.
- Tabel ranking: Rank, Nama, Badge, Reading, Coding, Essay, Total Score.
- Baris pengguna yang sedang login ditandai.
- Admin & teacher memakai route `/leaderboard` (layout admin).
- Student memakai route `/student/leaderboard` (layout student).

## Non-goals

- Leaderboard global lintas course.
- Akses publik tanpa login.
- Perubahan backend.

## Constraints

- Endpoint `GET /student/leaderboard?course_id=...` sudah ada dan hanya
  butuh JWT (semua role bisa).
- Daftar course dari `GET /courses` (JWT, semua role).
- Semua HTTP lewat `@/lib/apiClient`.
- Bahasa UI: Indonesia. Warna primary `#531DAB`.

## Approaches

- **A (dipilih): satu komponen, dua route.** `LeaderboardManager` dipakai
  ulang di `/leaderboard` dan `/student/leaderboard`. Tiap role tetap
  mendapat sidebar/layout yang sesuai. Backend tidak berubah.
- **B: satu route `/leaderboard` untuk semua.** Lebih sedikit file, tapi
  student melihat sidebar admin. Ditolak.
- **C: layout sadar-role di satu route.** Perlu refactor layout, risiko
  ke halaman lain. Ditolak.

## Design

- `features/leaderboard/` berisi types, service, hook, dan
  `LeaderboardManager`.
- Halaman memuat daftar course, memilih course pertama sebagai default,
  lalu memuat leaderboard course tersebut.
- Dropdown course memicu pemuatan ulang data.
- State: loading (Spin), error (pesan + tombol coba lagi), dan empty.
- Kolom rank memakai penanda warna untuk 3 teratas; nama user login
  diberi label "Anda".
- Menu student "Leaderboard" diaktifkan mengarah ke
  `/student/leaderboard`; menu teacher ditambah akses ke
  `/leaderboard`.

## Left to the builder

- Detail styling tabel/kartu mengikuti pola halaman student yang ada.
- Format badge: nama badge sebagai Tag (aset gambar badge belum tersedia).
