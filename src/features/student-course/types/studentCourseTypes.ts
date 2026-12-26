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

export interface CourseLevel {
  id: number;
  level_name: string;
  description: string;
  isactive: boolean;
  lessonCount: number;
  subLessonCount: number;
  isLocked: boolean;
}

export interface CourseDetail extends Course {
  levels: CourseLevel[];
}

export interface CourseMaterialContent {
  id: number;
  sub_lesson_id: number;
  title: string;
  materials: string;
  url_video: string;
  content_position: number;
  published: boolean;
  isactive: boolean;
}

export interface CourseCodeQuestionContent {
  id: number;
  sub_lesson_id: number;
  code_question: string;
  image: string;
  score: number;
  hint: string;
  solution_code?: string;
  isactive: boolean;
}

export interface CourseEssayQuestionContent {
  id: number;
  sub_lesson_id: number;
  code_question_id: number;
  essay_question: string;
  answer: string;
  answer_2: string;
  answer_3: string;
  answer_4: string;
  isactive: boolean;
}

export interface CourseSubLessonTree {
  id: number;
  lesson_id: number;
  title: string;
  order_position: number;
  isactive: boolean;
  materials: CourseMaterialContent[];
  codeQuestion: CourseCodeQuestionContent | null;
  essayQuestions: CourseEssayQuestionContent[];
}

export interface CourseLessonTree {
  id: number;
  course_id: number;
  level_id: number;
  title: string;
  description: string;
  position: number;
  img_thumbnail: string;
  published: boolean;
  isactive: boolean;
  sublessons: CourseSubLessonTree[];
}

export interface StudentProgressItem {
  id: number;
  user_id: number;
  course_id: number;
  sub_lesson_id: number;
  status: string;
}

export interface CodeRunResult {
  success: boolean;
  result: {
    status: string;
    output: string;
    message: string;
    passed: boolean;
    point: number;
    can_submit: boolean;
  };
  question_id: number;
  class_name: string;
}

export interface SubmitTestPayload {
  code_question_id: number;
  sub_lesson_id: number;
  course_id: number;
  level_id: number;
  score: number;
  code_explain: string;
  answer: string[];
  essay_question_id: number[];
}

export interface CourseReportSubLesson {
  id: number;
  lesson_id: number;
  title: string;
  order_position: number;
  isactive: boolean;
}

export interface CourseReportItem {
  sublesson: CourseReportSubLesson;
  readScore: number;
  codingScore: number;
  essayScore: number;
  totalScore: number;
  status: string;
}

export interface CourseReportCourse {
  id: number;
  course_name: string;
  description: string;
  img_thumbnail: string;
  published: boolean;
  isactive: boolean;
}

export interface CourseReportStudentCourse {
  id: number;
  student_id: number;
  course_id: number;
  total_score: number;
  badge_id: number;
  isactive: boolean;
}

export interface CourseReport {
  course: CourseReportCourse | null;
  studentCourse: CourseReportStudentCourse | null;
  badge: BadgeRef | null;
  reportData: CourseReportItem[];
  finishedTests: number;
  totalTests: number;
  progressPercent: number;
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

export type { Course, Lesson, SubLesson, Material };export interface SubLessonReportEssayQuestion {
  id: number;
  sub_lesson_id: number;
  code_question_id: number;
  essay_question: string;
  answer_key?: string;
  isactive: boolean;
}

export interface SubLessonReportEssayAnswer {
  id: number;
  user_id: number;
  essay_question_id: number;
  answer: string;
  konteks_penjelasan: number;
  keruntutan: number;
  kebenaran: number;
  teacher_notes: string;
  is_approved_by_teacher: boolean;
  isactive: boolean;
}

export interface SubLessonReportEssayDetail {
  question: SubLessonReportEssayQuestion;
  answer: SubLessonReportEssayAnswer | null;
  score: number;
}

export interface SubLessonReportCodeLog {
  id: number;
  message: string;
  time_count: number;
  is_error: boolean;
}

export interface SubLessonReport {
  course: { id: number; course_name: string; description?: string; img_thumbnail?: string } | null;
  sublesson: { id: number; lesson_id: number; title: string } | null;
  progress: { id: number; status: string } | null;
  status: string;
  readScore: number;
  codingScore: number;
  essayScore: number;
  totalScore: number;
  codeQuestion: { id: number; code_question: string; hint?: string } | null;
  codeAnswer: { id: number; is_code_right: boolean; exploring_score: number; answer?: string } | null;
  codeLogs: SubLessonReportCodeLog[];
  essayDetails: SubLessonReportEssayDetail[];
  user: { id: number; class_id: number | null; name: string } | null;
}
