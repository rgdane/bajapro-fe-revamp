"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { teacherDashboardServices } from "../services/teacherDashboardServices";
import type {
  TeacherDashboardData,
  TeacherDashboardFilter,
} from "../types/teacherDashboardTypes";

function toErrorMessage(err: unknown, fallback: string): string {
  return err instanceof Error ? err.message : fallback;
}

export function useTeacherDashboard(filter?: TeacherDashboardFilter) {
  const [data, setData] = useState<TeacherDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const requestIdRef = useRef(0);

  const classId = filter?.classId;
  const courseId = filter?.courseId;

  const load = useCallback(async () => {
    const requestId = ++requestIdRef.current;
    setLoading(true);
    setError(null);
    try {
      const res = await teacherDashboardServices.getDashboard({
        classId,
        courseId,
      });
      if (requestId !== requestIdRef.current) return;
      setData(res.data ?? null);
    } catch (err) {
      if (requestId !== requestIdRef.current) return;
      setError(toErrorMessage(err, "Gagal memuat dashboard"));
    } finally {
      if (requestId === requestIdRef.current) setLoading(false);
    }
  }, [classId, courseId]);

  useEffect(() => {
    void (async () => {
      await load();
    })();
  }, [load]);

  return { data, loading, error, reload: load };
}

export default useTeacherDashboard;
