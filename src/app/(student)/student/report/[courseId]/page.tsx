import React from "react";
import StudentReportManager from "@/features/student-course/components/StudentReportManager";

export default async function Page({
  params,
}: {
  params: Promise<{ courseId: string }>;
}) {
  const { courseId } = await params;
  return <StudentReportManager courseId={Number(courseId)} />;
}