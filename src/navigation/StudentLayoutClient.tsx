"use client";

import React, { useState } from "react";
import { Layout } from "antd";
import { usePathname } from "next/navigation";
import StudentSidebar from "./StudentSidebar";
import StudentNavbar from "./StudentNavbar";
import StudentFooter from "./StudentFooter";
import { StudentGuard } from "@/features/auth/components/StudentGuard";

const { Content } = Layout;

export default function StudentLayoutClient({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const isMaterialPage = pathname.includes("/student/material");

  return (
    <StudentGuard>
      <Layout style={{ minHeight: "100vh" }}>
        {!isMaterialPage && (
          <StudentSidebar
            collapsed={collapsed}
            setCollapsed={setCollapsed}
            mobileOpen={mobileOpen}
            setMobileOpen={setMobileOpen}
          />
        )}
        <Layout
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            minWidth: 0,
          }}
        >
          <StudentNavbar
            setMobileOpen={isMaterialPage ? undefined : setMobileOpen}
          />
          {isMaterialPage ? (
            <Content style={{ flex: 1, background: "#f8fafc" }}>
              {children}
            </Content>
          ) : (
            <Content
              style={{
                flex: 1,
                background: "linear-gradient(135deg, #F4F0FF 0%, #E8F9FF 100%)",
              }}
            >
              <div className="p-4 sm:p-6 md:p-8 lg:p-10" style={{ flex: 1 }}>
                {children}
              </div>
            </Content>
          )}
          <StudentFooter />
        </Layout>
      </Layout>
    </StudentGuard>
  );
}