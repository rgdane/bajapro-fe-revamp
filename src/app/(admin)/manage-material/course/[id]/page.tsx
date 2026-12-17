import React, { Suspense } from "react";
import CourseDetail from "@/features/course/components/CourseDetail";
import { RoleGuard } from "@/features/auth/components/RoleGuard";

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <Suspense fallback={null}>
      <RoleGuard allow={["admin", "teacher"]}>
        <CourseDetail courseId={Number(id)} />
      </RoleGuard>
    </Suspense>
  );
}
