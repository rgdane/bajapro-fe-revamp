import React from "react";
import StudentReportManager from "@/features/student-course/components/StudentReportManager";
import ReportPageContainer from "@/features/student-course/components/ReportPageContainer";

export default async function Page({
  params,
}: {
  params: Promise<{ courseId: string }>;
}) {
  const { courseId } = await params;
  return (
    <ReportPageContainer>
      <StudentReportManager courseId={Number(courseId)} />
    </ReportPageContainer>
  );
}