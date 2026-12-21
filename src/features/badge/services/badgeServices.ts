import { apiRequest } from "@/lib/apiClient";
import type { Badge, BadgeFormValues } from "../types/badgeTypes";

export const badgeServices = {
  getBadges: () => apiRequest<Badge[]>("/badge_settings"),
  getBadgeById: (id: number) => apiRequest<Badge>(`/badge_settings/${id}`),
  createBadge: (data: BadgeFormValues) =>
    apiRequest<Badge>("/badge_settings", { method: "POST", body: data }),
  updateBadge: (id: number, data: Partial<BadgeFormValues>) =>
    apiRequest<Badge>(`/badge_settings/${id}`, { method: "PUT", body: data }),
  deleteBadge: (id: number) =>
    apiRequest<null>(`/badge_settings/${id}`, { method: "DELETE" }),
};

export default badgeServices;
