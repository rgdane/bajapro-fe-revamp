"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { studentDashboardServices } from "../services/studentDashboardServices";
import type { StudentDashboardData } from "../types/studentDashboardTypes";

function toErrorMessage(err: unknown, fallback: string): string {
  return err instanceof Error ? err.message : fallback;
}

export function useStudentDashboard() {
  const [data, setData] = useState<StudentDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const requestIdRef = useRef(0);

  const load = useCallback(async () => {
    const requestId = ++requestIdRef.current;
    setLoading(true);
    setError(null);
    try {
      const res = await studentDashboardServices.getDashboard();
      if (requestId !== requestIdRef.current) return;
      setData(res.data ?? null);
    } catch (err) {
      if (requestId !== requestIdRef.current) return;
      setError(toErrorMessage(err, "Gagal memuat dashboard"));
    } finally {
      if (requestId === requestIdRef.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    void (async () => {
      await load();
    })();
  }, [load]);

  return { data, loading, error, reload: load };
}

export default useStudentDashboard;
