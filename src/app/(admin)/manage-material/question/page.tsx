import React, { Suspense } from "react";
import MasterQuestion from "@/features/question/components/MasterQuestion";
import { AdminGuard } from "@/features/auth/components/AdminGuard";

export default function Page() {
  return (
    <Suspense fallback={null}>
      <AdminGuard>
        <MasterQuestion />
      </AdminGuard>
    </Suspense>
  );
}
