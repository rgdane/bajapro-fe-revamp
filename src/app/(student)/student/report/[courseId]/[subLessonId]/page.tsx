import React from "react";
import StudentSubLessonReportManager from "@/features/student-course/components/StudentSubLessonReportManager";
import ReportPageContainer from "@/features/student-course/components/ReportPageContainer";

export default async function Page({
  params,
}: {
  params: Promise<{ courseId: string; subLessonId: string }>;
}) {
  const { courseId, subLessonId } = await params;
  return (
    <ReportPageContainer>
      <StudentSubLessonReportManager
        courseId={Number(courseId)}
        subLessonId={Number(subLessonId)}
      />
    </ReportPageContainer>
  );
}
