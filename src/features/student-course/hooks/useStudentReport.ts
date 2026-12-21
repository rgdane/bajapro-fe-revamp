"use client";

import { useCallback, useEffect, useState } from "react";
import { studentCourseServices } from "../services/studentCourseServices";
import type { CourseReport } from "../types/studentCourseTypes";

function toErrorMessage(err: unknown, fallback: string): string {
  return err instanceof Error ? err.message : fallback;
}

export function useStudentReport(courseId: number, studentId?: number) {
  const [data, setData] = useState<CourseReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await studentCourseServices.getCourseReport(courseId, studentId);
      setData(res.data ?? null);
    } catch (err) {
      setError(toErrorMessage(err, "Gagal memuat data report"));
    } finally {
      setLoading(false);
    }
  }, [courseId, studentId]);

  useEffect(() => {
    void (async () => {
      await load();
    })();
  }, [load]);

  return { data, loading, error, reload: load };
}

export default useStudentReport;
