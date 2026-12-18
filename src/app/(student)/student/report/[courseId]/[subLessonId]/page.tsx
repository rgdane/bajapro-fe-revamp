import React from "react";
import StudentSubLessonReportManager from "@/features/student-course/components/StudentSubLessonReportManager";

export default async function Page({
  params,
}: {
  params: Promise<{ courseId: string; subLessonId: string }>;
}) {
  const { courseId, subLessonId } = await params;
  return (
    <StudentSubLessonReportManager
      courseId={Number(courseId)}
      subLessonId={Number(subLessonId)}
    />
  );
}
