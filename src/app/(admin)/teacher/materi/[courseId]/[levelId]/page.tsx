import React from "react";
import StudentMaterialManager from "@/features/student-course/components/StudentMaterialManager";

export default async function Page({
  params,
}: {
  params: Promise<{ courseId: string; levelId: string }>;
}) {
  const { courseId, levelId } = await params;
  return (
    <StudentMaterialManager
      courseId={Number(courseId)}
      levelId={Number(levelId)}
      mode="teacher"
    />
  );
}
