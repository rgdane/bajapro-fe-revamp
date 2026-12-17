"use client";

import { useCallback, useEffect, useState } from "react";
import type { Course } from "@/features/course/types/courseTypes";
import { studentCourseServices } from "../services/studentCourseServices";
import type { StudentCourse } from "../types/studentCourseTypes";

function toErrorMessage(err: unknown, fallback: string): string {
  return err instanceof Error ? err.message : fallback;
}

export function useStudentCourses() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [enrolled, setEnrolled] = useState<Record<number, StudentCourse>>({});
  const [progressMap, setProgressMap] = useState<Record<number, number>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [enrollingId, setEnrollingId] = useState<number | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [coursesRes, myRes, dashRes] = await Promise.all([
        studentCourseServices.getAllCourses(),
        studentCourseServices.getMyCourses(),
        studentCourseServices.getDashboard().catch(() => null),
      ]);

      const enrolledMap: Record<number, StudentCourse> = {};
      for (const item of myRes.data ?? []) {
        enrolledMap[item.course_id] = item;
      }

      const progress: Record<number, number> = {};
      for (const history of dashRes?.data?.lessonHistory ?? []) {
        progress[history.courseId] = history.progressPercent ?? 0;
      }

      setCourses(coursesRes.data ?? []);
      setEnrolled(enrolledMap);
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

  const enroll = useCallback(
    async (courseId: number) => {
      setEnrollingId(courseId);
      try {
        await studentCourseServices.enroll(courseId);
        await load();
      } finally {
        setEnrollingId(null);
      }
    },
    [load],
  );

  return {
    courses,
    enrolled,
    progressMap,
    loading,
    error,
    enrollingId,
    enroll,
    reload: load,
  };
}

export default useStudentCourses;