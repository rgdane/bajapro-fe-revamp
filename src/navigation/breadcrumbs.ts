export interface BreadcrumbItem {
  title: string;
  href?: string;
}

interface RoutePattern {
  pattern: string;
  crumbs: BreadcrumbItem[];
}

const ROUTES: RoutePattern[] = [
  { pattern: "/dashboard", crumbs: [{ title: "Dashboard", href: "/dashboard" }] },
  { pattern: "/profile", crumbs: [{ title: "Profil Saya", href: "/profile" }] },
  { pattern: "/leaderboard", crumbs: [{ title: "Leaderboard", href: "/leaderboard" }] },
  {
    pattern: "/badge",
    crumbs: [{ title: "Gamifikasi" }, { title: "Badge Settings", href: "/badge" }],
  },
  { pattern: "/report", crumbs: [{ title: "Report", href: "/report" }] },
  {
    pattern: "/report/:studentId/:courseId/:subLessonId",
    crumbs: [{ title: "Report", href: "/report" }, { title: "Detail" }],
  },
  { pattern: "/teacher/materi", crumbs: [{ title: "Materi", href: "/teacher/materi" }] },
  {
    pattern: "/teacher/materi/:courseId",
    crumbs: [{ title: "Materi", href: "/teacher/materi" }, { title: "Level" }],
  },
  {
    pattern: "/teacher/materi/:courseId/:levelId",
    crumbs: [
      { title: "Materi", href: "/teacher/materi" },
      { title: "Level", href: "/teacher/materi/:courseId" },
      { title: "Materi" },
    ],
  },
  {
    pattern: "/manage-material/level",
    crumbs: [{ title: "Kelola Materi" }, { title: "Level", href: "/manage-material/level" }],
  },
  {
    pattern: "/manage-material/course",
    crumbs: [{ title: "Kelola Materi" }, { title: "Course", href: "/manage-material/course" }],
  },
  {
    pattern: "/manage-material/course/add",
    crumbs: [
      { title: "Kelola Materi" },
      { title: "Course", href: "/manage-material/course" },
      { title: "Tambah" },
    ],
  },
  {
    pattern: "/manage-material/course/:id",
    crumbs: [
      { title: "Kelola Materi" },
      { title: "Course", href: "/manage-material/course" },
      { title: "Detail" },
    ],
  },
  {
    pattern: "/manage-material/question",
    crumbs: [{ title: "Kelola Materi" }, { title: "Question", href: "/manage-material/question" }],
  },
  {
    pattern: "/manage-material/question/add",
    crumbs: [
      { title: "Kelola Materi" },
      { title: "Question", href: "/manage-material/question" },
      { title: "Tambah" },
    ],
  },
  {
    pattern: "/manage-material/question/:id",
    crumbs: [
      { title: "Kelola Materi" },
      { title: "Question", href: "/manage-material/question" },
      { title: "Detail" },
    ],
  },
  {
    pattern: "/manage-user/kelas",
    crumbs: [{ title: "Kelola Pengguna" }, { title: "Kelas", href: "/manage-user/kelas" }],
  },
  {
    pattern: "/manage-user/sekolah",
    crumbs: [{ title: "Kelola Pengguna" }, { title: "Sekolah", href: "/manage-user/sekolah" }],
  },
  {
    pattern: "/manage-user/user",
    crumbs: [{ title: "Kelola Pengguna" }, { title: "Users", href: "/manage-user/user" }],
  },
  {
    pattern: "/manage-user/user/:id",
    crumbs: [
      { title: "Kelola Pengguna" },
      { title: "Users", href: "/manage-user/user" },
      { title: "Detail" },
    ],
  },
  {
    pattern: "/manage-user/approval",
    crumbs: [{ title: "Kelola Pengguna" }, { title: "Approval", href: "/manage-user/approval" }],
  },
];

const HIDDEN_SEGMENTS = new Set(["admin", "teacher", "student"]);

const isDynamic = (segment: string) => segment.startsWith(":");

const matches = (patternSegments: string[], pathSegments: string[]) =>
  patternSegments.length === pathSegments.length &&
  patternSegments.every(
    (segment, i) => isDynamic(segment) || segment === pathSegments[i],
  );

const capitalize = (value: string) =>
  value.charAt(0).toUpperCase() + value.slice(1);

const fallbackCrumbs = (pathname: string): BreadcrumbItem[] => {
  const segments = pathname
    .split("/")
    .filter(Boolean)
    .filter((segment) => !HIDDEN_SEGMENTS.has(segment) && !/^\d+$/.test(segment));

  if (segments.length === 0) return [{ title: "Dashboard" }];

  return segments.map((segment, i) => ({
    title: capitalize(segment.replace(/-/g, " ")),
    href: i < segments.length - 1 ? `/${segments.slice(0, i + 1).join("/")}` : undefined,
  }));
};

const resolveHref = (href: string, patternSegments: string[], pathSegments: string[]) =>
  patternSegments.reduce((acc, segment, i) => {
    if (!isDynamic(segment)) return acc;
    return acc.replace(`:${segment.slice(1)}`, pathSegments[i]);
  }, href);

export const getBreadcrumbs = (pathname: string): BreadcrumbItem[] => {
  const pathSegments = pathname.split("/").filter(Boolean);

  for (const route of ROUTES) {
    const patternSegments = route.pattern.split("/").filter(Boolean);
    if (matches(patternSegments, pathSegments)) {
      return route.crumbs.map((crumb) => ({
        ...crumb,
        href: crumb.href && resolveHref(crumb.href, patternSegments, pathSegments),
      }));
    }
  }

  return fallbackCrumbs(pathname);
};
