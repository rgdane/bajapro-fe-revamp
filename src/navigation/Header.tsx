"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  App,
  Layout,
  Breadcrumb,
  Space,
  Avatar,
  Typography,
  Dropdown,
  MenuProps,
} from "antd";
import {
  DownOutlined,
  UserOutlined,
  LogoutOutlined,
} from "@ant-design/icons";
import { authServices } from "@/features/auth/services/authServices";
import {
  resetAuthUserCache,
  useAuthUser,
} from "@/features/auth/hooks/useAuthUser";
import { getBreadcrumbs } from "@/navigation/breadcrumbs";

const { Header: AntHeader } = Layout;
const { Text } = Typography;

export const Header: React.FC = () => {
  const pathname = usePathname();
  const router = useRouter();
  const { message } = App.useApp();

  const breadcrumbItems = useMemo(() => {
    const crumbs = getBreadcrumbs(pathname);
    return crumbs.map((crumb, i) => {
      const isLast = i === crumbs.length - 1;
      if (isLast || !crumb.href) {
        return {
          title: (
            <span style={{ color: isLast ? "#531DAB" : "#8C8C8C", fontWeight: isLast ? 600 : 400 }}>
              {crumb.title}
            </span>
          ),
        };
      }
      return {
        title: (
          <Link
            href={crumb.href}
            style={{ color: "#8C8C8C", transition: "color 0.2s" }}
            className="hover:!text-[#531DAB]"
          >
            {crumb.title}
          </Link>
        ),
      };
    });
  }, [pathname]);

  const { user } = useAuthUser();
  const name = user?.name ?? "Administrator";
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await authServices.logout();
      resetAuthUserCache();
      router.replace("/login");
      router.refresh();
    } catch {
      message.error("Gagal keluar");
    } finally {
      setLoggingOut(false);
    }
  };

  const items: MenuProps["items"] = [
    {
      key: "profile",
      icon: <UserOutlined />,
      label: "Profil Saya",
      onClick: () => router.push("/profile"),
    },
    {
      key: "logout",
      icon: <LogoutOutlined />,
      danger: true,
      label: "Keluar",
      disabled: loggingOut,
      onClick: handleLogout,
    },
  ];

  return (
    <AntHeader
      style={{
        padding: "0 32px",
        background: "#ffffff",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        borderBottom: "1px solid #f0f0f0",
        height: "72px",
        position: "sticky",
        top: 0,
        zIndex: 50,
        flexShrink: 0,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <Breadcrumb style={{ fontSize: "15px" }} items={breadcrumbItems} />
      </div>

      <Dropdown menu={{ items }} trigger={["click"]}>
        <Space style={{ cursor: "pointer", gap: "8px" }}>
          <Avatar
            style={{
              backgroundColor: "#FAAD14", // Secondary color from palette
              color: "#ffffff",
              fontWeight: "bold",
            }}
          >
            {name.charAt(0).toUpperCase()}
          </Avatar>
          <Text
            style={{
              color: "#531DAB", // Primary color from palette
              fontWeight: 600,
              fontSize: "14px",
            }}
          >
            {name}
          </Text>
          <DownOutlined style={{ fontSize: "12px", color: "#531DAB", marginLeft: "4px" }} />
        </Space>
      </Dropdown>
    </AntHeader>
  );
};

export default Header;

