import React from "react";
import StudentSubLessonReportManager from "@/features/student-course/components/StudentSubLessonReportManager";

export default async function Page({
  params,
}: {
  params: Promise<{ studentId: string; courseId: string; subLessonId: string }>;
}) {
  const { studentId, courseId, subLessonId } = await params;
  return (
    <StudentSubLessonReportManager
      studentId={Number(studentId)}
      courseId={Number(courseId)}
      subLessonId={Number(subLessonId)}
      readOnly
      backHref={`/report?studentId=${studentId}&courseId=${courseId}`}
    />
  );
}
