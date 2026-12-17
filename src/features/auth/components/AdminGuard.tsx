"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Spin } from "antd";
import { useAuthUser } from "../hooks/useAuthUser";
import { roleHomePath } from "../roleRoutes";

export function AdminGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { user, loading } = useAuthUser();
  const allowed = user?.role === "admin";

  useEffect(() => {
    if (loading || allowed) return;
    router.replace(roleHomePath(user?.role));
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
