"use client";

import { useCallback, useEffect, useState } from "react";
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
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    if (!classId) return;
    setLoading(true);
    setError(null);
    try {
      const [allCourses, mappedIds] = await Promise.all([
        courseServices.getCourses(),
        classCourseServices.getByClass(classId),
      ]);
      setCourses(allCourses.data ?? []);
      setSelectedIds(mappedIds);
    } catch (err) {
      setError(toErrorMessage(err, "Gagal memuat course kelas"));
    } finally {
      setLoading(false);
    }
  }, [classId]);

  useEffect(() => {
    if (!open || !classId) return;
    void (async () => {
      await reload();
    })();
  }, [open, classId, reload]);

  const save = useCallback(
    async (ids: number[]) => {
      if (!classId) return;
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
    error,
    save,
    reload,
  };
}

export default useClassCourses;
