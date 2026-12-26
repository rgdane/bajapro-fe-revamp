import React from "react";
import TeacherLevelList from "@/features/teacher-course/components/TeacherLevelList";

export default async function Page({
  params,
}: {
  params: Promise<{ courseId: string }>;
}) {
  const { courseId } = await params;
  return <TeacherLevelList courseId={Number(courseId)} />;
}
