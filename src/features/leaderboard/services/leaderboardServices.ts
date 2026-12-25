import { apiRequest } from "@/lib/apiClient";
import type { LeaderboardEntry } from "../types/leaderboardTypes";

export const leaderboardServices = {
  getLeaderboard: (courseId: number, classId?: number | null) =>
    apiRequest<LeaderboardEntry[]>("/student/leaderboard", {
      query: {
        course_id: courseId,
        class_id: classId ?? undefined,
      },
    }),
};

export default leaderboardServices;
