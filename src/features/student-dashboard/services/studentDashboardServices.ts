import { apiRequest } from "@/lib/apiClient";
import type { StudentDashboardData } from "../types/studentDashboardTypes";

export const studentDashboardServices = {
  getDashboard: () =>
    apiRequest<StudentDashboardData>("/student/dashboard"),
};

export default studentDashboardServices;
