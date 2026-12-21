# Student Dashboard Design

## Goal

Menambahkan halaman dashboard student yang terintegrasi dengan `GET /student/dashboard` dan menjadikannya halaman awal student setelah login.

## Scope

- Route `/student/dashboard` di route group `(student)`.
- Feature module `src/features/student-dashboard/` berisi types, service, hook, dan komponen `StudentDashboardManager`.
- Menu Dashboard di `StudentSidebar` diaktifkan.
- `roleHomePath` untuk student diarahkan ke `/student/dashboard`.

## Non-Goals

- Tidak ada perubahan backend.
- Tidak memperbaiki data backend yang belum lengkap (`latestProgress.subLesson` kosong, `top5Leaderboard` memuat non-student dan `rank` 0).

## UI

- Sapaan memakai nama user login.
- Kartu ringkasan: Course Diikuti, Progress Belajar, Materi Selesai/Total, Total Skor.
- Achievement: badge, rank, total skor.
- Daftar course dari `lessonHistory` dengan progress, skor, aksi ke `/student/level/{courseId}` dan `/student/report/{courseId}`.
- Aktivitas terakhir dari `latestProgress`; judul fallback memakai course/sub-lesson id bila data sub-lesson kosong.
- Top 5 leaderboard dengan nomor urut posisi, penanda "Anda", dan tautan `/student/leaderboard`.
- State loading, error + "Coba lagi", dan empty.

## Constraints

- Request via `@/lib/apiClient`.
- Bahasa UI Indonesia, primary `#531DAB`.
- Gambar memakai `resolveImageUrl`.
- Verifikasi: `npx tsc --noEmit` dan `npm run lint`.
