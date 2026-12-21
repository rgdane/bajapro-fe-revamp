"use client";

import React from "react";
import { Button, ConfigProvider, Drawer, Layout, Menu } from "antd";
import {
  BarChartOutlined,
  BookOutlined,
  DashboardOutlined,
  LogoutOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
} from "@ant-design/icons";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { authServices } from "@/features/auth/services/authServices";
import { resetAuthUserCache } from "@/features/auth/hooks/useAuthUser";

const { Sider } = Layout;

interface StudentSidebarProps {
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
}

const StudentSidebar: React.FC<StudentSidebarProps> = ({
  collapsed,
  setCollapsed,
  mobileOpen,
  setMobileOpen,
}) => {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    await authServices.logout();
    resetAuthUserCache();
    router.replace("/login");
    router.refresh();
  };

  let activeKey = "course";
  if (pathname.includes("/student/leaderboard")) activeKey = "leaderboard";
  else if (pathname.includes("/student/dashboard")) activeKey = "dashboard";

  const menuItems = [
    {
      key: "dashboard",
      icon: <DashboardOutlined style={{ fontSize: 18 }} />,
      label: <Link href="/student/dashboard">Dashboard</Link>,
    },
    {
      key: "course",
      icon: <BookOutlined style={{ fontSize: 18 }} />,
      label: <Link href="/student/course">Course</Link>,
    },
    {
      key: "leaderboard",
      icon: <BarChartOutlined style={{ fontSize: 18 }} />,
      label: <Link href="/student/leaderboard">Leaderboard</Link>,
    },
  ];

  const sidebarContent = (inDrawer = false) => (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <div
        style={{
          padding: "16px 20px",
          height: 72,
          display: "flex",
          alignItems: "center",
          justifyContent: collapsed && !inDrawer ? "center" : "space-between",
          borderBottom: "1px solid #F3F4F6",
        }}
      >
        {(!collapsed || inDrawer) && (
          <div
            style={{
              fontWeight: 800,
              fontSize: 18,
              display: "flex",
              alignItems: "center",
            }}
          >
            <span style={{ color: "#531DAB" }}>BAJA</span>
            <span style={{ color: "#F59E0B" }}>PRO</span>
          </div>
        )}
        {!inDrawer && (
          <Button
            type="text"
            icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            onClick={() => setCollapsed(!collapsed)}
            style={{ fontSize: 16, color: "#531DAB" }}
          />
        )}
      </div>

      <div style={{ flex: 1, paddingTop: 24 }}>
        <Menu
          mode="inline"
          selectedKeys={[activeKey]}
          items={menuItems}
          style={{ border: "none" }}
          inlineCollapsed={!inDrawer && collapsed}
          onClick={() => inDrawer && setMobileOpen(false)}
        />
      </div>

      <div style={{ padding: 16, borderTop: "1px solid #F3F4F6" }}>
        <Button
          type="text"
          icon={<LogoutOutlined />}
          onClick={() => void handleLogout()}
          danger
          block
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: collapsed && !inDrawer ? "center" : "flex-start",
            gap: collapsed && !inDrawer ? 0 : 12,
            height: 40,
            borderRadius: 8,
            fontWeight: 600,
            fontSize: 14,
          }}
        >
          {(!collapsed || inDrawer) && <span>Logout</span>}
        </Button>
      </div>
    </div>
  );

  return (
    <ConfigProvider
      theme={{
        components: {
          Menu: {
            itemColor: "#595959",
            itemSelectedColor: "#531DAB",
            itemHoverColor: "#531DAB",
            itemHoverBg: "#EEE8F7",
            itemSelectedBg: "#EEE8F7",
            itemHeight: 46,
            fontSize: 14,
          },
        },
        token: { colorPrimary: "#531DAB" },
      }}
    >
      <div className="hidden md:block">
        <Sider
          trigger={null}
          collapsible
          collapsed={collapsed}
          theme="light"
          width={240}
          collapsedWidth={80}
          style={{
            height: "100vh",
            position: "sticky",
            top: 0,
            left: 0,
            borderRight: "1px solid #E5E7EB",
            zIndex: 1001,
            backgroundColor: "#FFFFFF",
          }}
        >
          {sidebarContent(false)}
        </Sider>
      </div>

      <Drawer
        placement="left"
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        closable={false}
        width={260}
        styles={{ body: { padding: 0 } }}
        className="md:hidden"
      >
        {sidebarContent(true)}
      </Drawer>
    </ConfigProvider>
  );
};

export default StudentSidebar;