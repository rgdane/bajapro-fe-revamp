import React, { Suspense } from "react";
import MasterCourse from "@/features/course/components/MasterCourse";
import { RoleGuard } from "@/features/auth/components/RoleGuard";

export default function Page() {
  return (
    <Suspense fallback={null}>
      <RoleGuard allow={["admin", "teacher"]}>
        <MasterCourse />
      </RoleGuard>
    </Suspense>
  );
}
