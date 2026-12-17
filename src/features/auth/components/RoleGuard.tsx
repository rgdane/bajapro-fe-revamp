"use client";

import React, { useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Spin } from "antd";
import { useAuthUser } from "../hooks/useAuthUser";
import type { AuthRole } from "../types/authTypes";

export interface RoleGuardProps {
  allow: AuthRole[];
  children: React.ReactNode;
}

export function RoleGuard({ allow, children }: RoleGuardProps) {
  const router = useRouter();
  const { user, loading } = useAuthUser();

  const allowKey = useMemo(() => allow.join(","), [allow]);
  const permitted = !!user && allowKey.split(",").includes(user.role);

  useEffect(() => {
    if (loading || permitted) return;
    router.replace(
      user?.role === "teacher" ? "/manage-material/course" : "/manage-user/user",
    );
  }, [loading, permitted, router, user?.role]);

  if (loading || !permitted) {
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

export default RoleGuard;
