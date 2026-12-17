import React, { Suspense } from "react";
import MasterQuestion from "@/features/question/components/MasterQuestion";
import { RoleGuard } from "@/features/auth/components/RoleGuard";

export default function Page() {
  return (
    <Suspense fallback={null}>
      <RoleGuard allow={["admin", "teacher"]}>
        <MasterQuestion />
      </RoleGuard>
    </Suspense>
  );
}
