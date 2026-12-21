# Student Dashboard Implementation Plan

> **For agentic workers:** Execute inline task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Halaman `/student/dashboard` terintegrasi dengan endpoint `/student/dashboard` dan menjadi halaman awal student.

**Architecture:** Feature module `src/features/student-dashboard` (types → service → hook → komponen), dirender oleh route di `(student)`.

**Tech Stack:** Next.js App Router, React 19, TypeScript, Ant Design 5, Tailwind CSS 4.

**Spec:** `docs/superpowers/specs/2026-12-20-student-dashboard-design.md`

## Global Constraints

- Semua request via `@/lib/apiClient`.
- Bahasa UI Indonesia; warna primary `#531DAB`.
- Tanpa commit/push.

## Review Focus

- Respons backend dengan `latestProgress` kosong atau `subLesson` kosong tetap tampil wajar.
- `lessonHistory` kosong menampilkan empty state, bukan error.
- `rank` dari backend bisa string/angka; tampilkan aman.
- Path gambar relatif (`java.png`, `warrior.png`) tetap termuat lewat `resolveImageUrl`.
- Error API menampilkan tombol "Coba lagi" yang memanggil ulang request.

---

### Task 1: Types, service, hook

**Files:**
- Create: `src/features/student-dashboard/types/studentDashboardTypes.ts`
- Create: `src/features/student-dashboard/services/studentDashboardServices.ts`
- Create: `src/features/student-dashboard/hooks/useStudentDashboard.ts`

**Interfaces:**
- Produces: `StudentDashboardData`, `studentDashboardServices.getDashboard(): Promise<ApiResponse<StudentDashboardData>>`, `useStudentDashboard(): { data, loading, error, reload }`.

- [ ] **Step 1:** Definisikan tipe `StudentDashboardData` sesuai `DashboardResponseDto` backend.
- [ ] **Step 2:** Buat service yang memanggil `apiRequest<StudentDashboardData>("/student/dashboard")`.
- [ ] **Step 3:** Buat hook dengan guard `requestIdRef`, state `data/loading/error`, dan `reload`.
- [ ] **Step 4:** Verifikasi `npx tsc --noEmit`.

### Task 2: Komponen dashboard + route

**Files:**
- Create: `src/features/student-dashboard/components/StudentDashboardManager.tsx`
- Create: `src/app/(student)/student/dashboard/page.tsx`

**Interfaces:**
- Consumes: `useStudentDashboard`, `resolveImageUrl`, `useAuthUser`.
- Produces: komponen default `StudentDashboardManager`.

- [ ] **Step 1:** Implementasikan kartu ringkasan, achievement, course list, aktivitas terakhir, top 5 leaderboard, serta state loading/error/empty.
- [ ] **Step 2:** Buat route `/student/dashboard` yang merender komponen.
- [ ] **Step 3:** Verifikasi `npx tsc --noEmit`.

### Task 3: Navigasi

**Files:**
- Modify: `src/navigation/StudentSidebar.tsx`
- Modify: `src/features/auth/roleRoutes.ts`

- [ ] **Step 1:** Aktifkan menu Dashboard menjadi `<Link href="/student/dashboard">Dashboard</Link>`.
- [ ] **Step 2:** Ubah `roleHomePath` student ke `/student/dashboard`.
- [ ] **Step 3:** Verifikasi `npx tsc --noEmit`, `npm run lint`, `npm run build`.
