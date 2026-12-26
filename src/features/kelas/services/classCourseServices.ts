import { apiRequest } from "@/lib/apiClient";
import type { ClassCourseResponse } from "../types/classCourseTypes";

export const classCourseServices = {
  getByClass: async (classId: number) => {
    const res = await apiRequest<ClassCourseResponse>(`/class/${classId}/courses`);
    return res.data?.course_ids ?? [];
  },
  setForClass: async (classId: number, courseIds: number[]) => {
    await apiRequest<ClassCourseResponse>(`/class/${classId}/courses`, {
      method: "PUT",
      body: { course_ids: courseIds },
    });
  },
};

export default classCourseServices;
