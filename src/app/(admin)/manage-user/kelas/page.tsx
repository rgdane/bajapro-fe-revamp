import React, { Suspense } from "react";
import MasterKelas from "@/features/kelas/components/MasterKelas";
import { RoleGuard } from "@/features/auth/components/RoleGuard";

export default function Page() {
  return (
    <Suspense fallback={null}>
      <RoleGuard allow={["admin", "teacher"]}>
        <MasterKelas />
      </RoleGuard>
    </Suspense>
  );
}
