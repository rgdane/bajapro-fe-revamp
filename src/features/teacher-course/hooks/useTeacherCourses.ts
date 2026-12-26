"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuthUser } from "@/features/auth/hooks/useAuthUser";
import { courseServices } from "@/features/course/services/courseServices";
import type { Course } from "@/features/course/types/courseTypes";
import { classCourseServices } from "@/features/kelas/services/classCourseServices";
import { kelasServices } from "@/features/kelas/services/kelasServices";

function toErrorMessage(err: unknown, fallback: string): string {
  return err instanceof Error ? err.message : fallback;
}

export function useTeacherCourses() {
  const { isAdmin, loading: authLoading } = useAuthUser();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const reload = useCallback(() => setReloadKey((key) => key + 1), []);

  useEffect(() => {
    if (authLoading) return;
    let active = true;

    void (async () => {
      setLoading(true);
      setError(null);
      try {
        const allRes = await courseServices.getCourses();
        const activeCourses = (allRes.data ?? []).filter(
          (course) => course.isactive !== false,
        );

        if (isAdmin) {
          if (active) setCourses(activeCourses);
          return;
        }

        const classRes = await kelasServices.getClasses({ preload: true });
        const classes = classRes.data ?? [];
        if (classes.length === 0) {
          if (active) setCourses([]);
          return;
        }

        const mappings = await Promise.all(
          classes.map((kelas) =>
            classCourseServices
              .getByClass(kelas.id)
              .catch(() => [] as number[]),
          ),
        );
        const allowedIds = new Set(mappings.flat());

        if (active) {
          setCourses(
            activeCourses.filter((course) => allowedIds.has(course.id)),
          );
        }
      } catch (err) {
        if (active) {
          setError(toErrorMessage(err, "Gagal memuat katalog materi"));
        }
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [authLoading, isAdmin, reloadKey]);

  return { courses, loading, error, reload };
}

export default useTeacherCourses;
