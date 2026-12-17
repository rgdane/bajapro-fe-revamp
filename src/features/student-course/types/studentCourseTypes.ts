import type { Course, Lesson, SubLesson, Material } from "@/features/course/types/courseTypes";

export interface BadgeRef {
  id: number;
  name: string;
  image: string;
  min_score: number;
  max_score: number;
  isactive: boolean;
}

export interface StudentCourse {
  id: number;
  user_id: number;
  course_id: number;
  total_score: number;
  badge_id: number;
  isactive: boolean;
  created_at?: string;
  updated_at?: string;
  course?: Course | null;
  badge?: BadgeRef | null;
}

export interface CourseProgress {
  id: number;
  student_id: number;
  course_id: number;
  total_score: number;
  badge_id: number;
  isactive: boolean;
  badge?: BadgeRef | null;
}

export interface StudentDashboard {
  enrolledCount: number;
  overallProgress: number;
  materialsTotal: number;
  materialsCompleted: number;
  lessonHistory?: Array<{
    courseId: number;
    progressPercent: number;
    total_score: number;
  }>;
  achievement?: {
    badge: string;
    badgeImage: string;
    rank: string | number;
    totalScore: number;
  };
  top5Leaderboard?: Array<{
    id: number;
    name: string;
    total_score: number;
  }>;
}

export type { Course, Lesson, SubLesson, Material };