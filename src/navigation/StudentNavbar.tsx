"use client";

import React from "react";
import { Avatar, Button, Dropdown, Layout, Space, Typography } from "antd";
import type { MenuProps } from "antd";
import { usePathname, useRouter } from "next/navigation";
import {
  DownOutlined,
  HomeOutlined,
  LogoutOutlined,
  MenuOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { authServices } from "@/features/auth/services/authServices";
import {
  resetAuthUserCache,
  useAuthUser,
} from "@/features/auth/hooks/useAuthUser";

const { Header } = Layout;
const { Text } = Typography;

interface StudentNavbarProps {
  setMobileOpen?: (open: boolean) => void;
}

const StudentNavbar: React.FC<StudentNavbarProps> = ({ setMobileOpen }) => {
  const pathname = usePathname();
  const router = useRouter();
  const { user } = useAuthUser();

  const name = user?.name ?? "Pelajar";
  const initials = (() => {
    const parts = name.trim().split(" ");
    if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  })();

  const handleLogout = async () => {
    await authServices.logout();
    resetAuthUserCache();
    router.replace("/login");
    router.refresh();
  };

  const userMenu: MenuProps["items"] = [
    {
      key: "profile",
      icon: <UserOutlined />,
      label: "Profil Saya",
      onClick: () => router.push("/student/profile"),
    },
    { type: "divider" },
    {
      key: "logout",
      icon: <LogoutOutlined style={{ color: "#ff4d4f" }} />,
      label: <span style={{ color: "#ff4d4f" }}>Keluar</span>,
      onClick: () => void handleLogout(),
    },
  ];

  let pageTitle = "Course";
  if (pathname.includes("/student/material")) pageTitle = "Materi";
  else if (pathname.includes("/student/level")) pageTitle = "Level";
  else if (pathname.includes("/student/report")) pageTitle = "Report";
  else if (pathname.includes("/student/profile")) pageTitle = "Profile";
  else if (pathname.includes("/student/dashboard")) pageTitle = "Dashboard";
  else if (pathname.includes("/student/leaderboard")) pageTitle = "Leaderboard";

  return (
    <Header
      style={{
        padding: "0 24px",
        background: "#ffffff",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        borderBottom: "1px solid #E5E7EB",
        height: 72,
        position: "sticky",
        top: 0,
        zIndex: 1000,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        {setMobileOpen && (
          <div className="md:hidden">
            <Button
              type="text"
              icon={<MenuOutlined />}
              onClick={() => setMobileOpen(true)}
              style={{ fontSize: 20, color: "#531DAB" }}
            />
          </div>
        )}
        <Button
          type="text"
          icon={<HomeOutlined />}
          onClick={() => router.push("/student/dashboard")}
          style={{ color: "#531DAB", fontWeight: 600 }}
        >
          Home
        </Button>
        <div className="hidden md:block" style={{ width: 44 }} />
      </div>

      <div style={{ display: "flex", justifyContent: "center", flex: 1 }}>
        <Text style={{ fontSize: 18, fontWeight: 600, color: "#1F2937" }}>
          {pageTitle}
        </Text>
      </div>

      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        <Dropdown
          menu={{ items: userMenu }}
          placement="bottomRight"
          trigger={["click"]}
        >
          <Space style={{ cursor: "pointer", gap: 10 }}>
            <Avatar
              style={{
                backgroundColor: "#F59E0B",
                color: "#fff",
                fontWeight: "bold",
              }}
            >
              {initials}
            </Avatar>
            <Text
              className="hidden sm:inline"
              style={{ color: "#531DAB", fontWeight: 600, fontSize: 14 }}
            >
              {name}
            </Text>
            <DownOutlined style={{ fontSize: 12, color: "#531DAB" }} />
          </Space>
        </Dropdown>
      </div>
    </Header>
  );
};

export default StudentNavbar;