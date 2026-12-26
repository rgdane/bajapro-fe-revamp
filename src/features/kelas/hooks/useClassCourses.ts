"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { courseServices } from "@/features/course/services/courseServices";
import type { Course } from "@/features/course/types/courseTypes";
import { classCourseServices } from "../services/classCourseServices";

function toErrorMessage(err: unknown, fallback: string): string {
  return err instanceof Error ? err.message : fallback;
}

export function useClassCourses(classId: number | null, open: boolean) {
  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Token untuk menolak respons basi saat classId/open berubah cepat.
  const requestSeq = useRef(0);

  const reload = useCallback(async () => {
    if (!classId) return;
    const seq = ++requestSeq.current;
    setSelectedIds([]);
    setLoaded(false);
    setLoading(true);
    setError(null);
    try {
      const [allCourses, mappedIds] = await Promise.all([
        courseServices.getCourses(),
        classCourseServices.getByClass(classId),
      ]);
      if (seq !== requestSeq.current) return;
      setCourses(allCourses.data ?? []);
      setSelectedIds(mappedIds);
      setLoaded(true);
    } catch (err) {
      if (seq !== requestSeq.current) return;
      setSelectedIds([]);
      setError(toErrorMessage(err, "Gagal memuat course kelas"));
    } finally {
      if (seq === requestSeq.current) setLoading(false);
    }
  }, [classId]);

  useEffect(() => {
    if (!open || !classId) {
      requestSeq.current += 1;
      return;
    }
    void (async () => {
      await reload();
    })();
    return () => {
      requestSeq.current += 1;
    };
  }, [open, classId, reload]);

  const save = useCallback(
    async (ids: number[]) => {
      if (!classId) throw new Error("Kelas tidak valid");
      setSaving(true);
      try {
        await classCourseServices.setForClass(classId, ids);
      } finally {
        setSaving(false);
      }
    },
    [classId],
  );

  return {
    courses,
    selectedIds,
    setSelectedIds,
    loading,
    saving,
    loaded,
    error,
    save,
    reload,
  };
}

export default useClassCourses;
