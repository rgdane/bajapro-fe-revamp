export interface TeacherProgressItem {
  subLessonId: number;
  title: string;
  lessonTitle: string;
  averageProgress: number;
  completedStudents: number;
  enrolledStudents: number;
}

export interface TeacherReviewItem {
  id: number;
  studentId: number;
  studentName: string;
  courseId: number;
  courseName: string;
  subLessonId: number;
  subLessonTitle: string;
  essayQuestion: string;
  answer: string;
  updatedAt: string | null;
}

export interface TeacherClassItem {
  id: number;
  className: string;
  schoolName: string;
  studentCount: number;
  averageProgress: number;
}

export interface TeacherDashboardData {
  totalClasses: number;
  totalStudents: number;
  pendingReviews: number;
  approvedTasks: number;
  progress: TeacherProgressItem[];
  reviewQueue: TeacherReviewItem[];
  classes: TeacherClassItem[];
}

export interface TeacherDashboardFilter {
  classId?: number;
  courseId?: number;
}
