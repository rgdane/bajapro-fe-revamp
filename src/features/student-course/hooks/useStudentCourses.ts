"use client";

import { useCallback, useEffect, useState } from "react";
import type { Course } from "@/features/course/types/courseTypes";
import { studentCourseServices } from "../services/studentCourseServices";

function toErrorMessage(err: unknown, fallback: string): string {
  return err instanceof Error ? err.message : fallback;
}

export function useStudentCourses() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [progressMap, setProgressMap] = useState<Record<number, number>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [myRes, allRes, dashRes] = await Promise.all([
        studentCourseServices.getMyCourses(),
        studentCourseServices.getAllCourses().catch(() => null),
        studentCourseServices.getDashboard().catch(() => null),
      ]);

      const myCourses = myRes.data ?? [];
      const metaById = new Map(
        (allRes?.data ?? []).map((course) => [course.id, course]),
      );

      const mappedCourses = myCourses
        .map((item) => metaById.get(item.course_id) ?? item.course)
        .filter((course): course is Course => !!course);

      const progress: Record<number, number> = {};
      for (const history of dashRes?.data?.lessonHistory ?? []) {
        progress[history.courseId] = history.progressPercent ?? 0;
      }

      setCourses(mappedCourses);
      setProgressMap(progress);
    } catch (err) {
      setError(toErrorMessage(err, "Gagal memuat daftar course"));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void (async () => {
      await load();
    })();
  }, [load]);

  return {
    courses,
    progressMap,
    loading,
    error,
    reload: load,
  };
}

export default useStudentCourses;
