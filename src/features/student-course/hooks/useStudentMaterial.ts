"use client";

import { useCallback, useEffect, useState } from "react";
import { studentCourseServices } from "../services/studentCourseServices";
import type {
  CourseLessonTree,
  CourseProgress,
  StudentProgressItem,
} from "../types/studentCourseTypes";

function toErrorMessage(err: unknown, fallback: string): string {
  return err instanceof Error ? err.message : fallback;
}

export function useStudentMaterial(
  courseId: number,
  levelId: number,
  mode: "student" | "teacher" = "student",
) {
  const [tree, setTree] = useState<CourseLessonTree[]>([]);
  const [progress, setProgress] = useState<StudentProgressItem[]>([]);
  const [courseProgress, setCourseProgress] = useState<CourseProgress | null>(
    null,
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      if (mode === "teacher") {
        const treeRes =
          await studentCourseServices.getTeacherMaterialTree(courseId, levelId);
        setTree(treeRes.data ?? []);
        setProgress([]);
        setCourseProgress(null);
      } else {
        const [treeRes, progressRes, courseProgressRes] = await Promise.all([
          studentCourseServices.getMaterialTree(courseId, levelId),
          studentCourseServices.getProgress(courseId),
          studentCourseServices.getCourseProgress(courseId).catch(() => null),
        ]);

        setTree(treeRes.data ?? []);
        setProgress(progressRes.data ?? []);
        setCourseProgress(courseProgressRes?.data ?? null);
      }
    } catch (err) {
      setError(toErrorMessage(err, "Gagal memuat materi pembelajaran"));
    } finally {
      setLoading(false);
    }
  }, [courseId, levelId, mode]);

  useEffect(() => {
    void (async () => {
      await load();
    })();
  }, [load]);

  return { tree, progress, courseProgress, loading, error, reload: load };
}

export default useStudentMaterial;