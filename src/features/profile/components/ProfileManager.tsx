"use client";

import React, { useEffect, useState } from "react";
import {
  App,
  Avatar,
  Button,
  Card,
  Col,
  Divider,
  Form,
  Input,
  Row,
  Space,
  Tag,
  Typography,
} from "antd";
import {
  BankOutlined,
  LockOutlined,
  MailOutlined,
  SaveOutlined,
  TeamOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { authServices } from "@/features/auth/services/authServices";
import {
  notifyAuthUserUpdated,
  useAuthUser,
} from "@/features/auth/hooks/useAuthUser";

const { Title, Text } = Typography;

const PRIMARY = "#531DAB";

const ROLE_LABEL: Record<string, string> = {
  admin: "Administrator",
  teacher: "Pengajar",
  student: "Siswa",
};

interface ProfileFormValues {
  name: string;
  email: string;
}

interface PasswordFormValues {
  current_password: string;
  new_password: string;
  confirm_password: string;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function ProfileManager() {
  const { message } = App.useApp();
  const { user, loading } = useAuthUser();

  const [profileForm] = Form.useForm<ProfileFormValues>();
  const [passwordForm] = Form.useForm<PasswordFormValues>();
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    if (!user) return;
    profileForm.setFieldsValue({
      name: user.name,
      email: user.email,
    });
  }, [user, profileForm]);

  const handleSaveProfile = async (values: ProfileFormValues) => {
    setSavingProfile(true);
    try {
      const updated = await authServices.updateProfile({
        name: values.name.trim(),
        email: values.email.trim(),
      });
      profileForm.setFieldsValue({
        name: updated.name,
        email: updated.email,
      });
      notifyAuthUserUpdated();
      message.success("Profil berhasil diperbarui");
    } catch (err) {
      message.error(
        err instanceof Error ? err.message : "Gagal memperbarui profil",
      );
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (values: PasswordFormValues) => {
    setSavingPassword(true);
    try {
      await authServices.changePassword({
        current_password: values.current_password,
        new_password: values.new_password,
      });
      passwordForm.resetFields();
      notifyAuthUserUpdated();
      message.success("Password berhasil diubah");
    } catch (err) {
      message.error(
        err instanceof Error ? err.message : "Gagal mengubah password",
      );
    } finally {
      setSavingPassword(false);
    }
  };

  const name = user?.name ?? "";
  const roleLabel = user ? ROLE_LABEL[user.role] ?? user.role : "-";

  return (
    <div style={{ maxWidth: 960, margin: "0 auto", width: "100%" }}>
      <div style={{ marginBottom: 24 }}>
        <Title level={2} style={{ marginBottom: 4, color: "#1F2937" }}>
          Profil Saya
        </Title>
        <Text style={{ color: "#6B7280" }}>
          Kelola informasi akun dan keamanan akun Anda.
        </Text>
      </div>

      <Row gutter={[20, 20]}>
        <Col xs={24} md={10}>
          <Card
            style={{
              borderRadius: 16,
              border: "1px solid #E5E7EB",
              boxShadow: "0 4px 16px rgba(0,0,0,0.03)",
              height: "100%",
            }}
            styles={{ body: { padding: 24 } }}
          >
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                textAlign: "center",
                gap: 8,
              }}
            >
              <Avatar
                size={88}
                style={{
                  backgroundColor: "#F59E0B",
                  color: "#FFFFFF",
                  fontSize: 32,
                  fontWeight: 800,
                }}
              >
                {loading ? "..." : getInitials(name)}
              </Avatar>
              <Title level={4} style={{ margin: "8px 0 0", color: "#1F2937" }}>
                {loading ? "Memuat..." : name || "-"}
              </Title>
              <Tag
                style={{
                  borderRadius: 9999,
                  padding: "2px 12px",
                  color: PRIMARY,
                  background: "#F3E8FF",
                  border: "1px solid #D8B4FE",
                  fontWeight: 600,
                }}
              >
                {roleLabel}
              </Tag>
            </div>

            <Divider style={{ margin: "20px 0" }} />

            <Space direction="vertical" size={14} style={{ width: "100%" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <MailOutlined style={{ color: PRIMARY }} />
                <Text style={{ color: "#374151" }}>{user?.email ?? "-"}</Text>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <BankOutlined style={{ color: PRIMARY }} />
                <Text style={{ color: "#374151" }}>
                  {user?.school?.school_name ?? "-"}
                </Text>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <TeamOutlined style={{ color: PRIMARY }} />
                <Text style={{ color: "#374151" }}>
                  {user?.class?.class_name ?? "-"}
                </Text>
              </div>
            </Space>
          </Card>
        </Col>

        <Col xs={24} md={14}>
          <Space direction="vertical" size={20} style={{ width: "100%" }}>
            <Card
              title={
                <span style={{ fontWeight: 700, color: "#1F2937" }}>
                  <UserOutlined style={{ color: PRIMARY, marginRight: 8 }} />
                  Informasi Akun
                </span>
              }
              style={{
                borderRadius: 16,
                border: "1px solid #E5E7EB",
                boxShadow: "0 4px 16px rgba(0,0,0,0.03)",
              }}
            >
              <Form
                form={profileForm}
                layout="vertical"
                onFinish={(values) => void handleSaveProfile(values)}
              >
                <Form.Item
                  label="Nama Lengkap"
                  name="name"
                  rules={[
                    { required: true, message: "Nama wajib diisi" },
                    {
                      whitespace: true,
                      message: "Nama tidak boleh kosong",
                    },
                  ]}
                >
                  <Input prefix={<UserOutlined />} placeholder="Nama lengkap" />
                </Form.Item>
                <Form.Item
                  label="Email"
                  name="email"
                  rules={[
                    { required: true, message: "Email wajib diisi" },
                    { type: "email", message: "Format email tidak valid" },
                  ]}
                >
                  <Input prefix={<MailOutlined />} placeholder="nama@email.com" />
                </Form.Item>
                <Button
                  type="primary"
                  htmlType="submit"
                  icon={<SaveOutlined />}
                  loading={savingProfile}
                  style={{ background: PRIMARY }}
                >
                  Simpan Perubahan
                </Button>
              </Form>
            </Card>

            <Card
              title={
                <span style={{ fontWeight: 700, color: "#1F2937" }}>
                  <LockOutlined style={{ color: PRIMARY, marginRight: 8 }} />
                  Ubah Password
                </span>
              }
              style={{
                borderRadius: 16,
                border: "1px solid #E5E7EB",
                boxShadow: "0 4px 16px rgba(0,0,0,0.03)",
              }}
            >
              <Form
                form={passwordForm}
                layout="vertical"
                onFinish={(values) => void handleChangePassword(values)}
              >
                <Form.Item
                  label="Password Saat Ini"
                  name="current_password"
                  rules={[
                    { required: true, message: "Password saat ini wajib diisi" },
                  ]}
                >
                  <Input.Password
                    prefix={<LockOutlined />}
                    placeholder="Masukkan password saat ini"
                  />
                </Form.Item>
                <Form.Item
                  label="Password Baru"
                  name="new_password"
                  rules={[
                    { required: true, message: "Password baru wajib diisi" },
                    { min: 6, message: "Password minimal 6 karakter" },
                  ]}
                >
                  <Input.Password
                    prefix={<LockOutlined />}
                    placeholder="Minimal 6 karakter"
                  />
                </Form.Item>
                <Form.Item
                  label="Konfirmasi Password Baru"
                  name="confirm_password"
                  dependencies={["new_password"]}
                  rules={[
                    { required: true, message: "Konfirmasi password wajib diisi" },
                    ({ getFieldValue }) => ({
                      validator(_, value) {
                        if (!value || getFieldValue("new_password") === value) {
                          return Promise.resolve();
                        }
                        return Promise.reject(
                          new Error("Konfirmasi password tidak cocok"),
                        );
                      },
                    }),
                  ]}
                >
                  <Input.Password
                    prefix={<LockOutlined />}
                    placeholder="Ulangi password baru"
                  />
                </Form.Item>
                <Button
                  type="primary"
                  htmlType="submit"
                  icon={<LockOutlined />}
                  loading={savingPassword}
                  style={{ background: PRIMARY }}
                >
                  Ubah Password
                </Button>
              </Form>
            </Card>
          </Space>
        </Col>
      </Row>
    </div>
  );
}
