import React from "react";
import StudentLevelManager from "@/features/student-course/components/StudentLevelManager";

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <StudentLevelManager courseId={Number(id)} />;
}
