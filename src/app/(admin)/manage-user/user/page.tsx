import React, { Suspense } from "react";
import MasterUser from "@/features/user/components/MasterUser";
import { RoleGuard } from "@/features/auth/components/RoleGuard";

export default function Page() {
  return (
    <Suspense fallback={null}>
      <RoleGuard allow={["admin", "teacher"]}>
        <MasterUser />
      </RoleGuard>
    </Suspense>
  );
}
