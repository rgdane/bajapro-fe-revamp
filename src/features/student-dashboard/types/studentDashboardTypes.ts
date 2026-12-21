export interface DashboardCourse {
  id: number;
  course_name: string;
  image?: string;
  description?: string;
}

export interface DashboardLevel {
  id: number;
  title: string;
}

export interface DashboardLesson {
  id: number;
  title: string;
  course?: DashboardCourse;
  level?: DashboardLevel;
}

export interface DashboardSubLesson {
  id: number;
  title: string;
  lesson?: DashboardLesson;
}

export interface DashboardRecentProgress {
  id: number;
  courseId: number;
  subLessonId: number;
  status: string;
  updatedAt: string;
  subLesson?: DashboardSubLesson;
}

export interface DashboardLessonHistory {
  id: number;
  courseId: number;
  total_score: number;
  progressPercent: number;
  course?: DashboardCourse;
}

export interface DashboardAchievement {
  badge: string;
  badgeImage: string;
  rank: string | number;
  totalScore: number;
}

export interface DashboardLeaderboardEntry {
  id: number;
  rank: number;
  name: string;
  badge_name?: string;
  badge_image?: string;
  reading_score?: number;
  coding_score?: number;
  essay_score?: number;
  total_score: number;
}

export interface StudentDashboardData {
  enrolledCount: number;
  subLessonTotal: number;
  subLessonCompleted: number;
  overallProgress: number;
  materialsTotal: number;
  materialsCompleted: number;
  latestProgress: DashboardRecentProgress[];
  lessonHistory: DashboardLessonHistory[];
  achievement: DashboardAchievement;
  top5Leaderboard: DashboardLeaderboardEntry[];
}
