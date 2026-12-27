import React from "react";
import StudentSubLessonReportManager from "@/features/student-course/components/StudentSubLessonReportManager";
import ReportPageContainer from "@/features/student-course/components/ReportPageContainer";

export default async function Page({
  params,
}: {
  params: Promise<{ studentId: string; courseId: string; subLessonId: string }>;
}) {
  const { studentId, courseId, subLessonId } = await params;
  return (
    <ReportPageContainer>
      <StudentSubLessonReportManager
        studentId={Number(studentId)}
        courseId={Number(courseId)}
        subLessonId={Number(subLessonId)}
        readOnly
        backHref={`/report?studentId=${studentId}&courseId=${courseId}`}
      />
    </ReportPageContainer>
  );
}
