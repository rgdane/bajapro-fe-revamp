import React, { Suspense } from "react";
import QuestionForm from "@/features/question/components/QuestionForm";
import { AdminGuard } from "@/features/auth/components/AdminGuard";

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <Suspense fallback={null}>
      <AdminGuard>
        <QuestionForm questionId={Number(id)} />
      </AdminGuard>
    </Suspense>
  );
}
