import type { AuthRole } from "./types/authTypes";

export function roleHomePath(role?: AuthRole | null): string {
  if (role === "teacher") return "/dashboard";
  if (role === "student") return "/student/dashboard";
  return "/manage-user/user";
}

export default roleHomePath;