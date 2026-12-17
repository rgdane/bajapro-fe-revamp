"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Spin } from "antd";
import { useAuthUser } from "../hooks/useAuthUser";

export function AdminGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { user, loading } = useAuthUser();
  const allowed = user?.role === "admin";

  useEffect(() => {
    if (loading || allowed) return;
    router.replace(
      user?.role === "teacher" ? "/manage-material/course" : "/manage-user/user",
    );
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

export default AdminGuard;
