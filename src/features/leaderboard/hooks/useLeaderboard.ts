"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { leaderboardServices } from "../services/leaderboardServices";
import type { LeaderboardEntry } from "../types/leaderboardTypes";

function toErrorMessage(err: unknown, fallback: string): string {
  return err instanceof Error ? err.message : fallback;
}

export function useLeaderboard(
  courseId: number | null,
  classId?: number | null,
) {
  const [data, setData] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const requestIdRef = useRef(0);

  const load = useCallback(async () => {
    const requestId = ++requestIdRef.current;

    if (courseId === null) {
      setData([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await leaderboardServices.getLeaderboard(courseId, classId);
      if (requestId !== requestIdRef.current) return;
      setData(res.data ?? []);
    } catch (err) {
      if (requestId !== requestIdRef.current) return;
      setData([]);
      setError(toErrorMessage(err, "Gagal memuat leaderboard"));
    } finally {
      if (requestId === requestIdRef.current) setLoading(false);
    }
  }, [courseId, classId]);

  useEffect(() => {
    void (async () => {
      await load();
    })();
  }, [load]);

  return { data, loading, error, reload: load };
}

export default useLeaderboard;
