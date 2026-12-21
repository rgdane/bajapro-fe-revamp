import React, { Suspense } from "react";
import TeacherReportManager from "@/features/student-course/components/TeacherReportManager";

export default function Page() {
  return (
    <Suspense fallback={null}>
      <TeacherReportManager />
    </Suspense>
  );
}
