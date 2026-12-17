"use client";

import { useCallback, useEffect, useState } from "react";
import { studentCourseServices } from "../services/studentCourseServices";
import type { CourseDetail } from "../types/studentCourseTypes";

function toErrorMessage(err: unknown, fallback: string): string {
  return err instanceof Error ? err.message : fallback;
}

export function useStudentLevel(courseId: number) {
  const [course, setCourse] = useState<CourseDetail | null>(null);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [progressVal, setProgressVal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [detailRes, myRes, dashRes] = await Promise.all([
        studentCourseServices.getCourseDetail(courseId),
        studentCourseServices.getMyCourses(),
        studentCourseServices.getDashboard().catch(() => null),
      ]);

      setCourse(detailRes.data ?? null);
      setIsEnrolled(
        (myRes.data ?? []).some((item) => item.course_id === courseId),
      );

      const history = (dashRes?.data?.lessonHistory ?? []).find(
        (h) => h.courseId === courseId,
      );
      setProgressVal(history?.progressPercent ?? 0);
    } catch (err) {
      setError(toErrorMessage(err, "Gagal memuat detail course"));
    } finally {
      setLoading(false);
    }
  }, [courseId]);

  useEffect(() => {
    void (async () => {
      await load();
    })();
  }, [load]);

  const enroll = useCallback(async () => {
    setEnrolling(true);
    try {
      await studentCourseServices.enroll(courseId);
      setIsEnrolled(true);
    } finally {
      setEnrolling(false);
    }
  }, [courseId]);

  return { course, isEnrolled, progressVal, loading, enrolling, error, enroll };
}

export default useStudentLevel;