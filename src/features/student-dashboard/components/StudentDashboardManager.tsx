"use client";

import React, { useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  Button,
  Card,
  Col,
  Empty,
  Image,
  Progress,
  Row,
  Spin,
  Tag,
  Typography,
} from "antd";
import {
  BookOutlined,
  CheckCircleOutlined,
  FieldTimeOutlined,
  ReloadOutlined,
  StarFilled,
  TrophyFilled,
} from "@ant-design/icons";
import { useAuthUser } from "@/features/auth/hooks/useAuthUser";
import { resolveBadgeImage, resolveImageUrl } from "@/lib/imageUrl";
import { useStudentDashboard } from "../hooks/useStudentDashboard";
import type {
  DashboardLessonHistory,
  DashboardRecentProgress,
} from "../types/studentDashboardTypes";

const { Title, Text, Paragraph } = Typography;

const PRIMARY = "#531DAB";

function formatDate(value?: string): string {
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

export default function StudentDashboardManager() {
  const router = useRouter();
  const { user } = useAuthUser();
  const { data, loading, error, reload } = useStudentDashboard();

  const courseNameById = useMemo(() => {
    const map = new Map<number, string>();
    for (const item of data?.lessonHistory ?? []) {
      const id = item.courseId || item.course?.id;
      if (id && item.course?.course_name) {
        map.set(id, item.course.course_name);
      }
    }
    return map;
  }, [data?.lessonHistory]);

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
  const achievement = dashboard?.achievement;
  const lessonHistory = dashboard?.lessonHistory ?? [];
  const latestProgress = dashboard?.latestProgress ?? [];
  const top5 = dashboard?.top5Leaderboard ?? [];
  const badgeName = achievement?.badge?.trim();
  const badgeImage = resolveBadgeImage(achievement?.badgeImage, badgeName);
  const rankValue = achievement?.rank;
  const hasRank =
    rankValue !== undefined &&
    rankValue !== null &&
    String(rankValue).trim() !== "" &&
    String(rankValue).trim() !== "-";

  return (
    <div style={{ maxWidth: 1200, margin: "0 auto", width: "100%" }}>
      <div style={{ marginBottom: 24 }}>
        <Title level={2} style={{ marginBottom: 4, color: "#1F2937" }}>
          Halo, {user?.name ?? "Student"}!
        </Title>
        <Text style={{ color: "#6B7280" }}>
          Pantau progress belajar, achievement, dan peringkatmu di sini.
        </Text>
      </div>

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} xl={6}>
          <StatCard
            icon={<BookOutlined />}
            label="Course Diikuti"
            value={dashboard?.enrolledCount ?? 0}
            hint="Total course yang kamu ikuti"
            accent={PRIMARY}
          />
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <StatCard
            icon={<FieldTimeOutlined />}
            label="Progress Belajar"
            value={`${dashboard?.overallProgress ?? 0}%`}
            hint="Rata-rata progress seluruh course"
            accent="#0EA5E9"
          />
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <StatCard
            icon={<CheckCircleOutlined />}
            label="Materi Selesai"
            value={`${dashboard?.materialsCompleted ?? 0}/${dashboard?.materialsTotal ?? 0}`}
            hint="Materi yang sudah diselesaikan"
            accent="#10B981"
          />
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <StatCard
            icon={<StarFilled />}
            label="Total Skor"
            value={achievement?.totalScore ?? 0}
            hint={hasRank ? `Peringkat #${rankValue}` : undefined}
            accent="#F59E0B"
          />
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} lg={16}>
          <Card
            title={
              <span style={{ fontWeight: 700, color: "#1F2937" }}>
                Course Saya
              </span>
            }
            extra={
              <Button type="link" onClick={() => router.push("/student/course")}>
                Lihat semua
              </Button>
            }
            style={{
              borderRadius: 16,
              border: "1px solid #E5E7EB",
              height: "100%",
            }}
            styles={{ body: { padding: 20 } }}
          >
            {lessonHistory.length === 0 ? (
              <Empty description="Belum ada course yang diikuti" />
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                {lessonHistory.map((item: DashboardLessonHistory) => {
                  const courseId = item.courseId || item.course?.id || 0;
                  const courseName =
                    item.course?.course_name ?? `Course #${courseId}`;
                  const thumb = resolveImageUrl(item.course?.image);
                  const progress = item.progressPercent ?? 0;

                  return (
                    <div
                      key={item.id}
                      style={{
                        display: "flex",
                        gap: 16,
                        padding: 14,
                        borderRadius: 12,
                        border: "1px solid #F3F4F6",
                        background: "#FFFFFF",
                        flexWrap: "wrap",
                      }}
                    >
                      <div
                        style={{
                          width: 112,
                          height: 76,
                          borderRadius: 10,
                          flexShrink: 0,
                          background: thumb
                            ? `url(${thumb}) center/cover no-repeat`
                            : "linear-gradient(135deg, #531DAB 0%, #8B5CF6 100%)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          color: "#FFFFFF",
                          fontSize: 24,
                        }}
                      >
                        {!thumb && <BookOutlined />}
                      </div>

                      <div style={{ flex: 1, minWidth: 200 }}>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: 8,
                            flexWrap: "wrap",
                          }}
                        >
                          <Text
                            style={{
                              fontWeight: 700,
                              fontSize: 16,
                              color: "#1F2937",
                            }}
                          >
                            {courseName}
                          </Text>
                          <Tag
                            style={{
                              borderRadius: 9999,
                              color: PRIMARY,
                              background: "#F3E8FF",
                              border: "1px solid #D8B4FE",
                              fontWeight: 700,
                              marginInlineEnd: 0,
                            }}
                          >
                            Skor {item.total_score ?? 0}
                          </Tag>
                        </div>

                        {item.course?.description && (
                          <Paragraph
                            ellipsis={{ rows: 1 }}
                            style={{
                              color: "#6B7280",
                              margin: "4px 0 8px",
                              fontSize: 13,
                            }}
                          >
                            {item.course.description}
                          </Paragraph>
                        )}

                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 10,
                            marginTop: 6,
                          }}
                        >
                          <Progress
                            percent={progress}
                            size="small"
                            strokeColor={PRIMARY}
                            style={{ flex: 1, margin: 0 }}
                          />
                          <Text
                            style={{
                              color: "#6B7280",
                              fontSize: 12,
                              whiteSpace: "nowrap",
                            }}
                          >
                            {progress}%
                          </Text>
                        </div>

                        <div
                          style={{
                            display: "flex",
                            gap: 8,
                            marginTop: 10,
                            flexWrap: "wrap",
                          }}
                        >
                          <Button
                            type="primary"
                            size="small"
                            onClick={() =>
                              router.push(`/student/level/${courseId}`)
                            }
                            style={{ background: PRIMARY }}
                          >
                            Lanjut Belajar
                          </Button>
                          <Button
                            size="small"
                            onClick={() =>
                              router.push(`/student/report/${courseId}`)
                            }
                          >
                            Lihat Report
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </Col>

        <Col xs={24} lg={8}>
          <Card
            title={
              <span style={{ fontWeight: 700, color: "#1F2937" }}>
                Achievement
              </span>
            }
            style={{
              borderRadius: 16,
              border: "1px solid #E5E7EB",
              height: "100%",
              background: "linear-gradient(180deg, #FAF5FF 0%, #FFFFFF 55%)",
            }}
            styles={{ body: { padding: 20 } }}
          >
            <div style={{ textAlign: "center" }}>
              <div
                style={{
                  width: 96,
                  height: 96,
                  margin: "0 auto 12px",
                  borderRadius: 9999,
                  background: "#F3E8FF",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  overflow: "hidden",
                  border: "2px solid #D8B4FE",
                }}
              >
                {badgeImage ? (
                  <Image
                    src={badgeImage}
                    alt={badgeName ?? "Badge"}
                    width={88}
                    height={88}
                    preview={false}
                    style={{ objectFit: "contain" }}
                  />
                ) : (
                  <TrophyFilled style={{ fontSize: 40, color: PRIMARY }} />
                )}
              </div>

              <Text style={{ display: "block", color: "#6B7280", fontSize: 13 }}>
                Badge Saat Ini
              </Text>
              <Title level={4} style={{ margin: "2px 0 14px", color: PRIMARY }}>
                {badgeName || "Belum ada badge"}
              </Title>

              <Row gutter={12}>
                <Col span={12}>
                  <div
                    style={{
                      borderRadius: 12,
                      background: "#FFFFFF",
                      border: "1px solid #F3F4F6",
                      padding: "12px 8px",
                    }}
                  >
                    <Text style={{ color: "#9CA3AF", fontSize: 12 }}>
                      Peringkat
                    </Text>
                    <div
                      style={{
                        fontSize: 20,
                        fontWeight: 800,
                        color: "#1F2937",
                      }}
                    >
                      {hasRank ? `#${rankValue}` : "-"}
                    </div>
                  </div>
                </Col>
                <Col span={12}>
                  <div
                    style={{
                      borderRadius: 12,
                      background: "#FFFFFF",
                      border: "1px solid #F3F4F6",
                      padding: "12px 8px",
                    }}
                  >
                    <Text style={{ color: "#9CA3AF", fontSize: 12 }}>
                      Total Skor
                    </Text>
                    <div
                      style={{
                        fontSize: 20,
                        fontWeight: 800,
                        color: "#1F2937",
                      }}
                    >
                      {achievement?.totalScore ?? 0}
                    </div>
                  </div>
                </Col>
              </Row>
            </div>
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} lg={12}>
          <Card
            title={
              <span style={{ fontWeight: 700, color: "#1F2937" }}>
                Aktivitas Terakhir
              </span>
            }
            style={{
              borderRadius: 16,
              border: "1px solid #E5E7EB",
              height: "100%",
            }}
            styles={{ body: { padding: 20 } }}
          >
            {latestProgress.length === 0 ? (
              <Empty description="Belum ada aktivitas belajar" />
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {latestProgress.map((item: DashboardRecentProgress) => {
                  const courseId = item.courseId;
                  const courseName =
                    item.subLesson?.lesson?.course?.course_name ||
                    courseNameById.get(courseId);
                  const subLessonTitle = item.subLesson?.title?.trim();
                  const title = subLessonTitle
                    ? subLessonTitle
                    : courseName
                      ? `Materi #${item.subLessonId} di ${courseName}`
                      : `Materi #${item.subLessonId}`;
                  const isCompleted = item.status === "completed";

                  return (
                    <div
                      key={item.id}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 12,
                        padding: "10px 12px",
                        borderRadius: 10,
                        border: "1px solid #F3F4F6",
                      }}
                    >
                      <div style={{ minWidth: 0 }}>
                        <Text
                          style={{
                            display: "block",
                            fontWeight: 600,
                            color: "#1F2937",
                          }}
                          ellipsis
                        >
                          {title}
                        </Text>
                        <Text style={{ color: "#9CA3AF", fontSize: 12 }}>
                          {formatDate(item.updatedAt)}
                        </Text>
                      </div>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 8,
                          flexShrink: 0,
                        }}
                      >
                        <Tag
                          color={isCompleted ? "success" : "default"}
                          style={{ borderRadius: 9999, marginInlineEnd: 0 }}
                        >
                          {isCompleted ? "Selesai" : item.status || "Diproses"}
                        </Tag>
                        {courseId > 0 && (
                          <Button
                            type="link"
                            size="small"
                            onClick={() =>
                              router.push(`/student/level/${courseId}`)
                            }
                            style={{ padding: 0 }}
                          >
                            Buka
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </Col>

        <Col xs={24} lg={12}>
          <Card
            title={
              <span style={{ fontWeight: 700, color: "#1F2937" }}>
                Top 5 Leaderboard
              </span>
            }
            extra={
              <Button
                type="link"
                onClick={() => router.push("/student/leaderboard")}
              >
                Lihat semua
              </Button>
            }
            style={{
              borderRadius: 16,
              border: "1px solid #E5E7EB",
              height: "100%",
            }}
            styles={{ body: { padding: 20 } }}
          >
            {top5.length === 0 ? (
              <Empty description="Belum ada data leaderboard" />
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {top5.slice(0, 5).map((entry, index) => {
                  const isCurrentUser = user?.id === entry.id;
                  const rank = index + 1;
                  const rankColor =
                    rank === 1
                      ? "#F59E0B"
                      : rank === 2
                        ? "#94A3B8"
                        : rank === 3
                          ? "#B45309"
                          : "#6B7280";

                  return (
                    <div
                      key={entry.id}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 12,
                        padding: "8px 12px",
                        borderRadius: 10,
                        background: isCurrentUser ? "#FAF5FF" : "#FFFFFF",
                        border: isCurrentUser
                          ? "1px solid #D8B4FE"
                          : "1px solid #F3F4F6",
                      }}
                    >
                      <span
                        style={{
                          width: 28,
                          height: 28,
                          borderRadius: 9999,
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontWeight: 800,
                          fontSize: 13,
                          color: rankColor,
                          background: `${rankColor}1A`,
                          flexShrink: 0,
                        }}
                      >
                        {rank}
                      </span>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <Text
                          style={{ fontWeight: 600, color: "#1F2937" }}
                          ellipsis
                        >
                          {entry.name}
                        </Text>
                        {isCurrentUser && (
                          <Tag
                            color="purple"
                            style={{
                              borderRadius: 9999,
                              marginInlineStart: 8,
                              marginInlineEnd: 0,
                            }}
                          >
                            Anda
                          </Tag>
                        )}
                      </div>
                      <Text style={{ fontWeight: 800, color: PRIMARY }}>
                        {entry.total_score ?? 0}
                      </Text>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </Col>
      </Row>
    </div>
  );
}
