import React, { Suspense } from "react";
import QuestionForm from "@/features/question/components/QuestionForm";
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
        <QuestionForm questionId={Number(id)} />
      </RoleGuard>
    </Suspense>
  );
}
