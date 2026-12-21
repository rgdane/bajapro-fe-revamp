# Leaderboard Frontend Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Halaman leaderboard per course yang bisa dilihat semua pengguna login, dengan data dari endpoint backend yang sudah ada.

**Architecture:** Satu fitur `features/leaderboard/` (types, service, hook, komponen) dipakai di dua route: `/leaderboard` untuk admin/teacher dan `/student/leaderboard` untuk student. Tidak ada perubahan backend.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript, Ant Design 6, Tailwind CSS 4.

**Spec:** `docs/superpowers/specs/2026-12-20-leaderboard-design.md`

## Global Constraints

- Semua request lewat `@/lib/apiClient` (`apiRequest`), jangan `fetch` langsung.
- Komponen client wajib `"use client"` di baris pertama.
- Bahasa UI Indonesia; warna primary `#531DAB`.
- Backend tidak diubah.
- Repo ini belum punya test runner; verifikasi memakai `npx tsc --noEmit` dan `npm run lint`.
- Jangan commit/push.

## Review Focus

- Course tanpa peserta: tabel menampilkan empty state, bukan error.
- Endpoint leaderboard gagal: pesan error tampil dan ada tombol coba lagi.
- User login tidak ada di leaderboard course tersebut: tabel tetap tampil tanpa penanda "Anda".
- Badge kosong: kolom badge tidak menampilkan Tag kosong yang aneh.
- Ganti course saat request lama masih berjalan: data yang tampil harus milik course terakhir.

---

### Task 1: Types, service, dan hook

**Files:**
- Create: `src/features/leaderboard/types/leaderboardTypes.ts`
- Create: `src/features/leaderboard/services/leaderboardServices.ts`
- Create: `src/features/leaderboard/hooks/useLeaderboard.ts`

**Interfaces:**
- Produces:
  - `interface LeaderboardEntry { id: number; rank: number; name: string; badge_name: string; badge_image: string; reading_score: number; coding_score: number; essay_score: number; total_score: number; }`
  - `leaderboardServices.getLeaderboard(courseId: number): Promise<ApiResponse<LeaderboardEntry[]>>`
  - `useLeaderboard(courseId: number | null): { data: LeaderboardEntry[]; loading: boolean; error: string | null; reload: () => Promise<void> }`

- [ ] **Step 1:** Buat tipe `LeaderboardEntry` sesuai kontrak `LeaderboardResponseDto` backend.
- [ ] **Step 2:** Buat service memanggil `apiRequest<LeaderboardEntry[]>("/student/leaderboard", { query: { course_id: courseId } })`.
- [ ] **Step 3:** Buat hook yang memuat data saat `courseId` berubah, mengabaikan hasil request lama (guard `active`), dan menyediakan `reload`.

### Task 2: Komponen `LeaderboardManager`

**Files:**
- Create: `src/features/leaderboard/components/LeaderboardManager.tsx`

**Interfaces:**
- Consumes: `useLeaderboard`, `courseServices.getCourses`, `useAuthUser`.
- Produces: default export `LeaderboardManager` tanpa props.

- [ ] **Step 1:** Muat daftar course saat mount; pilih course pertama sebagai default; simpan `selectedCourseId`.
- [ ] **Step 2:** Tampilkan judul "Leaderboard", deskripsi singkat, dan `Select` course.
- [ ] **Step 3:** Tampilkan `Spin` saat loading, alert/pesan + tombol "Coba lagi" saat error, dan `Empty` saat data kosong.
- [ ] **Step 4:** Render tabel dengan kolom Rank, Nama, Badge, Reading, Coding, Essay, Total Score. Tiga teratas diberi warna berbeda; baris user login diberi label "Anda". Badge kosong dirender "-".
- [ ] **Step 5:** Setelah semua muncul, jalankan `npx tsc --noEmit` di `bajapro-fe-revamp`; perbaiki error sampai lolos.

### Task 3: Route dan navigasi

**Files:**
- Create: `src/app/(admin)/leaderboard/page.tsx`
- Create: `src/app/(student)/student/leaderboard/page.tsx`
- Modify: `src/navigation/StudentSidebar.tsx`
- Modify: `src/navigation/Sidebar.tsx`

**Interfaces:**
- Consumes: default export `LeaderboardManager`.

- [ ] **Step 1:** Buat page admin yang merender `LeaderboardManager` (tanpa `RoleGuard`, supaya admin/teacher bisa akses).
- [ ] **Step 2:** Buat page student yang merender `LeaderboardManager`.
- [ ] **Step 3:** Aktifkan menu student: `label: <Link href="/student/leaderboard">Leaderboard</Link>` dan hapus `disabled`.
- [ ] **Step 4:** Tambahkan `"g-report": new Set(["leaderboard"])` pada `TEACHER_MENU` di `Sidebar.tsx`.
- [ ] **Step 5:** Jalankan `npm run lint` dan `npx tsc --noEmit`; keduanya harus lolos.
