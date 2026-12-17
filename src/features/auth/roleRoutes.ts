import type { AuthRole } from "./types/authTypes";

export function roleHomePath(role?: AuthRole | null): string {
  if (role === "teacher") return "/manage-material/course";
  if (role === "student") return "/student/course";
  return "/manage-user/user";
}

export default roleHomePath;