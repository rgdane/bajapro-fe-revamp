"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Spin } from "antd";
import { useAuthUser } from "../hooks/useAuthUser";

export function StudentGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { user, loading } = useAuthUser();
  const allowed = user?.role === "student";

  useEffect(() => {
    if (loading || allowed) return;
    if (user?.role === "teacher") router.replace("/manage-material/course");
    else router.replace("/manage-user/user");
  }, [allowed, loading, router, user?.role]);

  if (loading || !allowed) {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: 80,
        }}
      >
        <Spin size="large" />
      </div>
    );
  }

  return <>{children}</>;
}

export default StudentGuard;