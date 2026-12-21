"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Button, Card, Col, Row, Spin, Typography } from "antd";
import {
  BankOutlined,
  BookOutlined,
  TeamOutlined,
} from "@ant-design/icons";
import { useAuthUser } from "@/features/auth/hooks/useAuthUser";
import TeacherDashboardManager from "@/features/teacher-dashboard/components/TeacherDashboardManager";

const { Title, Text } = Typography;

const PRIMARY = "#531DAB";

const ADMIN_SHORTCUTS = [
  { label: "Kelola Users", path: "/manage-user/user", icon: <TeamOutlined /> },
  { label: "Kelola Kelas", path: "/manage-user/kelas", icon: <BankOutlined /> },
  {
    label: "Kelola Course",
    path: "/manage-material/course",
    icon: <BookOutlined />,
  },
];

function AdminDashboard() {
  const router = useRouter();
  const { user } = useAuthUser();

  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", width: "100%" }}>
      <Title level={2} style={{ marginBottom: 4, color: "#1F2937" }}>
        Halo, {user?.name ?? "Admin"}!
      </Title>
      <Text style={{ color: "#6B7280" }}>
        Ringkasan kelas dan progress tersedia di dashboard guru.
      </Text>

      <Row gutter={[16, 16]} style={{ marginTop: 20 }}>
        {ADMIN_SHORTCUTS.map((item) => (
          <Col xs={24} sm={8} key={item.path}>
            <Card
              hoverable
              onClick={() => router.push(item.path)}
              style={{ borderRadius: 16, border: "1px solid #E5E7EB" }}
              styles={{ body: { padding: 20 } }}
            >
              <div style={{ fontSize: 24, color: PRIMARY }}>{item.icon}</div>
              <Text style={{ fontWeight: 700, color: "#1F2937" }}>
                {item.label}
              </Text>
              <div>
                <Button type="link" style={{ padding: 0, color: PRIMARY }}>
                  Buka
                </Button>
              </div>
            </Card>
          </Col>
        ))}
      </Row>
    </div>
  );
}

export default function DashboardPage() {
  const { loading, isTeacher } = useAuthUser();

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", padding: 96 }}>
        <Spin size="large" />
      </div>
    );
  }

  return isTeacher ? <TeacherDashboardManager /> : <AdminDashboard />;
}
