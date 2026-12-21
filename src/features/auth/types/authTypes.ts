export type AuthRole = "admin" | "teacher" | "student";

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: AuthRole;
  school_id?: number | null;
  class_id?: number | null;
  is_password_default?: boolean;
  school?: { school_name?: string } | null;
  class?: { class_name?: string } | null;
}

export interface UpdateProfilePayload {
  name: string;
  email: string;
}

export interface ChangePasswordPayload {
  current_password: string;
  new_password: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface LoginResult {
  success: boolean;
  user?: AuthUser;
  error?: string;
}

export type RegisterRole = "student" | "teacher";

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  role: RegisterRole;
  nip?: string | null;
  class_code?: string;
  school_id?: number;
  proposed_school_name?: string;
}

export interface RegisterResult {
  success: boolean;
  user?: AuthUser;
  pending?: boolean;
  error?: string;
}
