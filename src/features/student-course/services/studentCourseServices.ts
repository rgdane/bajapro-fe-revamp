import { apiRequest } from "@/lib/apiClient";
import { courseServices } from "@/features/course/services/courseServices";
import type {
  CourseProgress,
  StudentCourse,
  StudentDashboard,
} from "../types/studentCourseTypes";

export const studentCourseServices = {
  getAllCourses: () => courseServices.getCourses(),

  getDashboard: () => apiRequest<StudentDashboard>("/student/dashboard"),

  getMyCourses: (preload = true) =>
    apiRequest<StudentCourse[]>("/student/my_courses", {
      query: { preload },
    }),

  getCourseProgress: (courseId: number) =>
    apiRequest<CourseProgress | null>("/student/course-progress", {
      query: { courseId },
    }),

  enroll: (courseId: number) =>
    apiRequest<StudentCourse>(`/student/${courseId}/enroll`, {
      method: "POST",
    }),
};

export default studentCourseServices;