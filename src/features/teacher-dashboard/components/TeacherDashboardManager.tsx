"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Avatar,
  Button,
  Card,
  Col,
  Empty,
  Progress,
  Row,
  Select,
  Spin,
  Tag,
  Typography,
} from "antd";
import {
  BookOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  ReloadOutlined,
  TeamOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { Table, type TableProps } from "@/components/ui/Table";
import { useAuthUser } from "@/features/auth/hooks/useAuthUser";
import { kelasServices } from "@/features/kelas/services/kelasServices";
import { courseServices } from "@/features/course/services/courseServices";
import type { Kelas } from "@/features/kelas/types/kelasTypes";
import type { Course } from "@/features/course/types/courseTypes";
import { useTeacherDashboard } from "../hooks/useTeacherDashboard";
import type {
  TeacherClassItem,
  TeacherProgressItem,
  TeacherReviewItem,
} from "../types/teacherDashboardTypes";

const { Title, Text, Paragraph } = Typography;

const PRIMARY = "#531DAB";

function formatDate(value?: string | null): string {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function StatCard({
  icon,
  label,
  value,
  hint,
  accent,
}: {
  icon: React.ReactNode;
  label: string;
  value: React.ReactNode;
  hint?: string;
  accent: string;
}) {
  return (
    <Card
      style={{
        borderRadius: 16,
        border: "1px solid #E5E7EB",
        boxShadow: "0 4px 16px rgba(0,0,0,0.03)",
        height: "100%",
      }}
      styles={{ body: { padding: 20 } }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <div
          style={{
            width: 46,
            height: 46,
            borderRadius: 12,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 20,
            color: accent,
            background: `${accent}1A`,
            flexShrink: 0,
          }}
        >
          {icon}
        </div>
        <div style={{ minWidth: 0 }}>
          <Text style={{ color: "#6B7280", fontSize: 13 }}>{label}</Text>
          <div
            style={{
              fontSize: 22,
              fontWeight: 800,
              color: "#1F2937",
              lineHeight: 1.3,
            }}
          >
            {value}
          </div>
          {hint && (
            <Text style={{ color: "#9CA3AF", fontSize: 12 }}>{hint}</Text>
          )}
        </div>
      </div>
    </Card>
  );
}

function ProgressBarChart({ items }: { items: TeacherProgressItem[] }) {
  if (items.length === 0) {
    return <Empty description="Pilih course untuk melihat progress materi" />;
  }

  const accent = (value: number) => {
    if (value >= 75) return "#10B981";
    if (value >= 40) return "#F59E0B";
    return PRIMARY;
  };

  return (
    <div style={{ overflowX: "auto", paddingBottom: 4 }}>
      <div
        style={{
          display: "flex",
          alignItems: "flex-end",
          gap: 12,
          minWidth: items.length * 60,
          paddingTop: 8,
        }}
      >
        {items.map((item) => (
          <div
            key={item.subLessonId}
            style={{
              flex: "0 0 48px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
            }}
          >
            <Text style={{ fontSize: 11, fontWeight: 700, color: "#1F2937" }}>
              {item.averageProgress}%
            </Text>
            <div
              title={`${item.title} — ${item.completedStudents}/${item.enrolledStudents} pelajar selesai`}
              style={{
                width: "100%",
                height: 120,
                display: "flex",
                alignItems: "flex-end",
                background: "#F3F4F6",
                borderRadius: 6,
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: "100%",
                  height: `${Math.max(item.averageProgress, 3)}%`,
                  background: `linear-gradient(180deg, ${accent(item.averageProgress)} 0%, ${accent(item.averageProgress)}CC 100%)`,
                  borderRadius: "6px 6px 0 0",
                  transition: "height 0.3s ease",
                }}
              />
            </div>
            <div
              title={`${item.lessonTitle} — ${item.title}`}
              style={{
                width: "100%",
                marginTop: 6,
                fontSize: 10,
                lineHeight: 1.2,
                color: "#6B7280",
                textAlign: "center",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {item.title}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ReviewQueue({
  items,
  onGrade,
}: {
  items: TeacherReviewItem[];
  onGrade: (item: TeacherReviewItem) => void;
}) {
  if (items.length === 0) {
    return <Empty description="Tidak ada tugas yang menunggu penilaian" />;
  }

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 8,
        maxHeight: 280,
        overflowY: "auto",
        paddingRight: 4,
      }}
    >
      {items.map((item) => (
        <div
          key={item.id}
          style={{
            padding: 10,
            borderRadius: 10,
            border: "1px solid #F3F4F6",
            background: "#FFFFFF",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Avatar
              size={28}
              icon={<UserOutlined />}
              style={{ background: "#F3E8FF", color: PRIMARY, flexShrink: 0 }}
            />
            <div style={{ minWidth: 0, flex: 1 }}>
              <Text
                style={{ fontWeight: 700, color: "#1F2937", fontSize: 13 }}
                ellipsis
              >
                {item.studentName}
              </Text>
              <div>
                <Text style={{ color: "#9CA3AF", fontSize: 11 }} ellipsis>
                  {item.courseName} • {item.subLessonTitle}
                </Text>
              </div>
            </div>
            <Button
              type="primary"
              size="small"
              onClick={() => onGrade(item)}
              style={{ background: PRIMARY, flexShrink: 0 }}
            >
              Nilai
            </Button>
          </div>

          <Paragraph
            ellipsis={{ rows: 1 }}
            style={{ color: "#6B7280", fontSize: 12, margin: "6px 0 0" }}
          >
            {item.essayQuestion}
          </Paragraph>

          <Text style={{ color: "#9CA3AF", fontSize: 11 }}>
            Dikumpulkan {formatDate(item.updatedAt)}
          </Text>
        </div>
      ))}
    </div>
  );
}

export default function TeacherDashboardManager() {
  const router = useRouter();
  const { user } = useAuthUser();
  const [classes, setClasses] = useState<Kelas[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [classId, setClassId] = useState<number | undefined>(undefined);
  const [courseId, setCourseId] = useState<number | undefined>(undefined);

  const { data, loading, error, reload } = useTeacherDashboard({
    classId,
    courseId,
  });

  useEffect(() => {
    if (!user?.id) return;
    let active = true;
    void kelasServices
      .getClasses({ teacher_id: user.id })
      .then((res) => {
        if (active) setClasses(res.data ?? []);
      })
      .catch(() => {
        if (active) setClasses([]);
      });
    return () => {
      active = false;
    };
  }, [user?.id]);

  useEffect(() => {
    let active = true;
    void courseServices
      .getCourses()
      .then((res) => {
        if (!active) return;
        const list = res.data ?? [];
        setCourses(list);
        setCourseId((prev) => prev ?? list[0]?.id);
      })
      .catch(() => {
        if (active) setCourses([]);
      });
    return () => {
      active = false;
    };
  }, []);

  const courseOptions = useMemo(
    () => courses.map((course) => ({ label: course.course_name, value: course.id })),
    [courses],
  );

  const classOptions = useMemo(
    () => classes.map((item) => ({ label: item.class_name, value: item.id })),
    [classes],
  );

  const activeCourseName = useMemo(
    () => courses.find((course) => course.id === courseId)?.course_name,
    [courses, courseId],
  );

  const activeClassName = useMemo(
    () => classes.find((item) => item.id === classId)?.class_name,
    [classes, classId],
  );

  const classColumns: TableProps<TeacherClassItem>["columns"] = [
    {
      title: "Kelas",
      dataIndex: "className",
      key: "className",
      render: (value: string, record) => (
        <div>
          <Text style={{ fontWeight: 600, color: "#1F2937" }}>{value}</Text>
          <div>
            <Text style={{ color: "#9CA3AF", fontSize: 12 }}>
              {record.schoolName || "-"}
            </Text>
          </div>
        </div>
      ),
    },
    {
      title: "Jumlah Pelajar",
      dataIndex: "studentCount",
      key: "studentCount",
      align: "center",
      width: 150,
      render: (value: number) => <Tag color="purple">{value} siswa</Tag>,
    },
    {
      title: "Rata-rata Progress",
      dataIndex: "averageProgress",
      key: "averageProgress",
      width: 220,
      render: (value: number) => (
        <Progress percent={value} size="small" strokeColor={PRIMARY} />
      ),
    },
  ];

  if (loading && !data) {
    return (
      <div style={{ display: "flex", justifyContent: "center", padding: 96 }}>
        <Spin size="large" />
      </div>
    );
  }

  if (error && !data) {
    return (
      <div style={{ maxWidth: 1100, margin: "0 auto", width: "100%" }}>
        <Card style={{ borderRadius: 16, textAlign: "center", padding: 24 }}>
          <Empty description={`Gagal memuat dashboard: ${error}`} />
          <Button
            type="primary"
            icon={<ReloadOutlined />}
            onClick={() => void reload()}
            style={{ marginTop: 16, background: PRIMARY }}
          >
            Coba lagi
          </Button>
        </Card>
      </div>
    );
  }

  const dashboard = data;

  return (
    <div style={{ maxWidth: 1200, margin: "0 auto", width: "100%" }}>
      <div
        style={{
          marginBottom: 20,
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "space-between",
          gap: 16,
          flexWrap: "wrap",
        }}
      >
        <div>
          <Title level={2} style={{ marginBottom: 4, color: "#1F2937" }}>
            Halo, {user?.name ?? "Guru"}!
          </Title>
          <Text style={{ color: "#6B7280" }}>
            Pantau kelas, progres belajar, dan tugas yang perlu dinilai.
          </Text>
        </div>
        <Button
          icon={<ReloadOutlined />}
          onClick={() => void reload()}
          loading={loading}
        >
          Muat ulang
        </Button>
      </div>

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} xl={6}>
          <StatCard
            icon={<BookOutlined />}
            label="Jumlah Kelas"
            value={dashboard?.totalClasses ?? 0}
            hint="Kelas yang Anda ampu"
            accent={PRIMARY}
          />
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <StatCard
            icon={<TeamOutlined />}
            label="Jumlah Pelajar"
            value={dashboard?.totalStudents ?? 0}
            hint="Pelajar di kelas Anda"
            accent="#0EA5E9"
          />
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <StatCard
            icon={<ClockCircleOutlined />}
            label="Menunggu Penilaian"
            value={dashboard?.pendingReviews ?? 0}
            hint="Tugas yang belum dinilai"
            accent="#F59E0B"
          />
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <StatCard
            icon={<CheckCircleOutlined />}
            label="Tugas Disetujui"
            value={dashboard?.approvedTasks ?? 0}
            hint="Tugas yang sudah dinilai"
            accent="#10B981"
          />
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} lg={16}>
          <Card
            title={
              <span style={{ fontWeight: 700, color: "#1F2937" }}>
                Progress Rata-rata Pelajar per Materi
              </span>
            }
            extra={
              <Text style={{ color: "#9CA3AF", fontSize: 12 }}>
                {activeCourseName ?? "Semua course"}
                {activeClassName ? ` • ${activeClassName}` : ""}
              </Text>
            }
            style={{
              borderRadius: 16,
              border: "1px solid #E5E7EB",
              height: "100%",
            }}
            styles={{ body: { padding: 20 } }}
          >
            <ProgressBarChart items={dashboard?.progress ?? []} />
          </Card>
        </Col>

        <Col xs={24} lg={8}>
          <Card
            title={
              <span style={{ fontWeight: 700, color: "#1F2937" }}>
                Tugas Perlu Dinilai
              </span>
            }
            extra={
              <Button type="link" onClick={() => router.push("/report")}>
                Lihat semua
              </Button>
            }
            style={{
              borderRadius: 16,
              border: "1px solid #E5E7EB",
              height: "100%",
            }}
            styles={{ body: { padding: 16 } }}
          >
            <ReviewQueue
              items={dashboard?.reviewQueue ?? []}
              onGrade={(item) =>
                router.push(
                  `/report/${item.studentId}/${item.courseId}/${item.subLessonId}`,
                )
              }
            />
          </Card>
        </Col>
      </Row>

      <Card
        title={
          <span style={{ fontWeight: 700, color: "#1F2937" }}>
            Daftar Kelas Aktif
          </span>
        }
        extra={
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <Select
              allowClear
              placeholder="Semua course"
              style={{ minWidth: 160 }}
              value={courseId}
              options={courseOptions}
              onChange={(value) => setCourseId(value ?? undefined)}
            />
            <Select
              allowClear
              placeholder="Pilih kelas"
              style={{ minWidth: 150 }}
              value={classId}
              options={classOptions}
              onChange={(value) => setClassId(value ?? undefined)}
            />
          </div>
        }
        style={{
          borderRadius: 16,
          border: "1px solid #E5E7EB",
          marginTop: 16,
        }}
        styles={{ body: { padding: 12 } }}
      >
        <Table<TeacherClassItem>
          rowKey="id"
          columns={classColumns}
          dataSource={dashboard?.classes ?? []}
          pagination={false}
          scroll={{ x: 600 }}
          locale={{ emptyText: "Belum ada kelas yang diampu" }}
        />
      </Card>
    </div>
  );
}
