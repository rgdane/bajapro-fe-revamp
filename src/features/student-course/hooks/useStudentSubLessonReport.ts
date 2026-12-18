"use client";

import { useCallback, useEffect, useState } from "react";
import { studentCourseServices } from "../services/studentCourseServices";
import type { SubLessonReport } from "../types/studentCourseTypes";

function toErrorMessage(err: unknown, fallback: string): string {
  return err instanceof Error ? err.message : fallback;
}

export function useStudentSubLessonReport(courseId: number, subLessonId: number) {
  const [data, setData] = useState<SubLessonReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updating, setUpdating] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await studentCourseServices.getSubLessonReport(courseId, subLessonId);
      setData((res.data as SubLessonReport | null) ?? null);
    } catch (err) {
      setError(toErrorMessage(err, "Gagal memuat detail report"));
    } finally {
      setLoading(false);
    }
  }, [courseId, subLessonId]);

  useEffect(() => {
    void (async () => {
      await load();
    })();
  }, [load]);

  const updateEssayAnswer = useCallback(
    async (answerId: number, answer: string) => {
      setUpdating(true);
      try {
        await studentCourseServices.updateEssayAnswer(answerId, answer);
        await load();
      } finally {
        setUpdating(false);
      }
    },
    [load],
  );

  return { data, loading, error, updating, reload: load, updateEssayAnswer };
}

export default useStudentSubLessonReport;
