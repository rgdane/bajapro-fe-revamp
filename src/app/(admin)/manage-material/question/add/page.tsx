import React, { Suspense } from "react";
import QuestionForm from "@/features/question/components/QuestionForm";
import { AdminGuard } from "@/features/auth/components/AdminGuard";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ subLessonId?: string }>;
}) {
  const { subLessonId } = await searchParams;
  return (
    <Suspense fallback={null}>
      <AdminGuard>
        <QuestionForm
          initialSubLessonId={subLessonId ? Number(subLessonId) : undefined}
        />
      </AdminGuard>
    </Suspense>
  );
}
