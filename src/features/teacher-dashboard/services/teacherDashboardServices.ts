import { apiRequest } from "@/lib/apiClient";
import type {
  TeacherDashboardData,
  TeacherDashboardFilter,
} from "../types/teacherDashboardTypes";

export const teacherDashboardServices = {
  getDashboard: (filter?: TeacherDashboardFilter) =>
    apiRequest<TeacherDashboardData>("/teacher/dashboard", {
      query: {
        classId: filter?.classId,
        courseId: filter?.courseId,
      },
    }),
};

export default teacherDashboardServices;
