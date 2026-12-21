import { apiRequest } from "@/lib/apiClient";
import type { LeaderboardEntry } from "../types/leaderboardTypes";

export const leaderboardServices = {
  getLeaderboard: (courseId: number) =>
    apiRequest<LeaderboardEntry[]>("/student/leaderboard", {
      query: { course_id: courseId },
    }),
};

export default leaderboardServices;
