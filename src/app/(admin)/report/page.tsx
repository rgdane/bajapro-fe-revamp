import React, { Suspense } from "react";
import TeacherReportManager from "@/features/student-course/components/TeacherReportManager";
import ReportPageContainer from "@/features/student-course/components/ReportPageContainer";

export default function Page() {
  return (
    <Suspense fallback={null}>
      <ReportPageContainer>
        <TeacherReportManager />
      </ReportPageContainer>
    </Suspense>
  );
}
