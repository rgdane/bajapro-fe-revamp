import { apiRequest } from "@/lib/apiClient";
import { courseServices } from "@/features/course/services/courseServices";
import type {
  CodeRunResult,
  CourseDetail,
  CourseLessonTree,
  CourseProgress,
  CourseReport,
  StudentCourse,
  StudentDashboard,
  StudentProgressItem,
  SubLessonReport,
  SubmitTestPayload,
} from "../types/studentCourseTypes";

export const studentCourseServices = {
  getAllCourses: () => courseServices.getCourses(),

  getCourseDetail: (courseId: number) =>
    apiRequest<CourseDetail>(`/courses/${courseId}`),

  getMaterialTree: (courseId: number, levelId: number) =>
    apiRequest<CourseLessonTree[]>("/materials/tree", {
      query: { courseId, levelId },
    }),

  getTeacherMaterialTree: (courseId: number, levelId: number) =>
    apiRequest<CourseLessonTree[]>("/teacher/material-tree", {
      query: { courseId, levelId },
    }),

  getProgress: (courseId: number) =>
    apiRequest<StudentProgressItem[]>("/progress", { query: { courseId } }),

  runCode: (questionId: number, code: string, user: string) =>
    apiRequest<CodeRunResult>(`/code_questions/${questionId}/run`, {
      method: "POST",
      body: { code, code_question_id: questionId, user },
    }),

  submitTest: (questionId: number, payload: SubmitTestPayload) =>
    apiRequest<{ success: boolean; message: string }>(
      `/code_questions/${questionId}/submit`,
      { method: "POST", body: payload },
    ),

  completeProgress: (subLessonId: number, status = "completed") =>
    apiRequest<StudentProgressItem>("/progress/complete", {
      method: "POST",
      body: { sub_lesson_id: subLessonId, status },
    }),

  getDashboard: () => apiRequest<StudentDashboard>("/student/dashboard"),

  getCourseReport: (courseId: number, studentId?: number) =>
    apiRequest<CourseReport>("/student/course-report", {
      query: { courseId, ...(studentId ? { studentId } : {}) },
    }),

  getSubLessonReport: (courseId: number, subLessonId: number, studentId?: number) =>
    apiRequest<SubLessonReport>("/student/sublesson-report", {
      query: { courseId, subLessonId, ...(studentId ? { studentId } : {}) },
    }),

  updateEssayAnswer: (answerId: number, answer: string) =>
    apiRequest<{ id: number; answer: string }>(`/essay_answer/${answerId}`, {
      method: "PATCH",
      body: { answer },
    }),

  reviewEssayAnswer: (
    answerId: number,
    isApprovedByTeacher: boolean,
    teacherNotes: string,
  ) =>
    apiRequest<{ id: number; is_approved_by_teacher: boolean; teacher_notes: string }>(
      `/essay_answer/${answerId}/review`,
      {
        method: "PATCH",
        body: { is_approved_by_teacher: isApprovedByTeacher, teacher_notes: teacherNotes },
      },
    ),

  getMyCourses: (preload = true) =>
    apiRequest<StudentCourse[]>("/student/my_courses", {
      query: { preload },
    }),

  getCourseProgress: (courseId: number) =>
    apiRequest<CourseProgress | null>("/student/course-progress", {
      query: { courseId },
    }),
};

export default studentCourseServices;