import React, { Suspense } from "react";
import MasterBadge from "@/features/badge/components/MasterBadge";
import { AdminGuard } from "@/features/auth/components/AdminGuard";

export default function Page() {
  return (
    <Suspense fallback={null}>
      <AdminGuard>
        <MasterBadge />
      </AdminGuard>
    </Suspense>
  );
}
