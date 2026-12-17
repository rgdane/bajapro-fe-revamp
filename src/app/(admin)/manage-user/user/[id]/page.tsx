import React, { Suspense } from "react";
import UserDetail from "@/features/user/components/UserDetail";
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
        <UserDetail userId={Number(id)} />
      </RoleGuard>
    </Suspense>
  );
}
