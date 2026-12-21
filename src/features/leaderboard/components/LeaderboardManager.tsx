"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Button, Card, Empty, Select, Spin, Tag, Typography } from "antd";
import {
  ReloadOutlined,
  TrophyFilled,
  UserOutlined,
} from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import { Table } from "@/components/ui/Table";
import { courseServices } from "@/features/course/services/courseServices";
import { useAuthUser } from "@/features/auth/hooks/useAuthUser";
import type { Course } from "@/features/course/types/courseTypes";
import { resolveBadgeImage } from "@/lib/imageUrl";
import { useLeaderboard } from "../hooks/useLeaderboard";
import type { LeaderboardEntry } from "../types/leaderboardTypes";

const { Title, Text } = Typography;

const RANK_COLORS: Record<number, string> = {
  1: "#F59E0B",
  2: "#94A3B8",
  3: "#B45309",
};

function RankBadge({ rank }: { rank: number }) {
  const color = RANK_COLORS[rank];

  if (!color) {
    return (
      <Text style={{ fontWeight: 700, color: "#6B7280" }}>{rank}</Text>
    );
  }

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
        minWidth: 42,
        padding: "2px 10px",
        borderRadius: 9999,
        background: `${color}1A`,
        color,
        fontWeight: 800,
      }}
    >
      <TrophyFilled />
      {rank}
    </span>
  );
}

export default function LeaderboardManager() {
  const { user } = useAuthUser();
  const [courses, setCourses] = useState<Course[]>([]);
  const [coursesLoading, setCoursesLoading] = useState(true);
  const [coursesError, setCoursesError] = useState<string | null>(null);
  const [selectedCourseId, setSelectedCourseId] = useState<number | null>(null);
  const [selectedBadge, setSelectedBadge] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    void (async () => {
      setCoursesLoading(true);
      setCoursesError(null);
      try {
        const res = await courseServices.getCourses();
        if (!active) return;
        const items = (res.data ?? []).filter((c) => c.isactive !== false);
        setCourses(items);
        setSelectedCourseId((current) => current ?? items[0]?.id ?? null);
      } catch (err) {
        if (!active) return;
        setCoursesError(
          err instanceof Error ? err.message : "Gagal memuat daftar course",
        );
      } finally {
        if (active) setCoursesLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  const { data, loading, error, reload } = useLeaderboard(selectedCourseId);

  const badgeOptions = useMemo(() => {
    const names = new Set<string>();
    data.forEach((entry) => {
      if (entry.badge_name) names.add(entry.badge_name);
    });
    return Array.from(names).map((name) => ({
      label: name,
      value: name,
    }));
  }, [data]);

  const filteredData = useMemo(
    () =>
      selectedBadge
        ? data.filter((entry) => entry.badge_name === selectedBadge)
        : data,
    [data, selectedBadge],
  );

  const columns = useMemo<ColumnsType<LeaderboardEntry>>(
    () => [
      {
        title: "Rank",
        dataIndex: "rank",
        key: "rank",
        width: 90,
        align: "center",
        render: (rank: number) => <RankBadge rank={rank} />,
      },
      {
        title: "Nama",
        dataIndex: "name",
        key: "name",
        render: (name: string, record) => (
          <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
            <Text style={{ fontWeight: 600, color: "#1F2937" }}>{name}</Text>
            {user?.id === record.id && (
              <Tag
                icon={<UserOutlined />}
                color="purple"
                style={{ borderRadius: 9999, marginInlineEnd: 0 }}
              >
                Anda
              </Tag>
            )}
          </span>
        ),
      },
      {
        title: "Badge",
        dataIndex: "badge_name",
        key: "badge_name",
        align: "center",
        render: (badge: string, record) => {
          if (!badge) {
            return <Text style={{ color: "#9CA3AF" }}>-</Text>;
          }

          const image = resolveBadgeImage(record.badge_image, badge);

          return (
            <Tag
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                borderRadius: 9999,
                padding: "2px 12px 2px 4px",
                color: "#531DAB",
                background: "#F3E8FF",
                border: "1px solid #D8B4FE",
                fontWeight: 600,
                marginInlineEnd: 0,
              }}
            >
              {image && (
                <img
                  src={image}
                  alt={badge}
                  style={{
                    width: 22,
                    height: 22,
                    objectFit: "contain",
                    borderRadius: "50%",
                  }}
                />
              )}
              {badge}
            </Tag>
          );
        },
      },
      {
        title: "Reading",
        dataIndex: "reading_score",
        key: "reading_score",
        align: "center",
        render: (value: number) => <Text style={{ color: "#4B5563" }}>{value}</Text>,
      },
      {
        title: "Coding",
        dataIndex: "coding_score",
        key: "coding_score",
        align: "center",
        render: (value: number) => <Text style={{ color: "#4B5563" }}>{value}</Text>,
      },
      {
        title: "Essay",
        dataIndex: "essay_score",
        key: "essay_score",
        align: "center",
        render: (value: number) => <Text style={{ color: "#4B5563" }}>{value}</Text>,
      },
      {
        title: "Total Score",
        dataIndex: "total_score",
        key: "total_score",
        align: "center",
        render: (value: number) => (
          <Text style={{ fontWeight: 800, color: "#531DAB" }}>{value}</Text>
        ),
      },
    ],
    [user?.id],
  );

  const renderBody = () => {
    if (coursesLoading || (selectedCourseId !== null && loading)) {
      return (
        <div style={{ display: "flex", justifyContent: "center", padding: 64 }}>
          <Spin size="large" />
        </div>
      );
    }

    if (coursesError) {
      return (
        <Empty description={`Gagal memuat daftar course: ${coursesError}`} />
      );
    }

    if (courses.length === 0) {
      return <Empty description="Belum ada course tersedia" />;
    }

    if (error) {
      return (
        <div style={{ textAlign: "center", padding: 32 }}>
          <Empty description={error} />
          <Button
            type="primary"
            icon={<ReloadOutlined />}
            onClick={() => void reload()}
            style={{ marginTop: 16, background: "#531DAB" }}
          >
            Coba lagi
          </Button>
        </div>
      );
    }

    return (
      <Table<LeaderboardEntry>
        rowKey="id"
        columns={columns}
        dataSource={filteredData}
        locale={{
          emptyText: (
            <Empty description="Belum ada peserta di course ini" />
          ),
        }}
        pagination={{ pageSize: 10, showSizeChanger: false }}
        scroll={{ x: 720 }}
        rowClassName={(record) =>
          user?.id === record.id ? "leaderboard-current-user" : ""
        }
      />
    );
  };

  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", width: "100%" }}>
      <div style={{ marginBottom: 24 }}>
        <Title level={2} style={{ marginBottom: 4, color: "#1F2937" }}>
          Leaderboard
        </Title>
        <Text style={{ color: "#6B7280" }}>
          Peringkat peserta berdasarkan skor reading, coding, dan essay per
          course.
        </Text>
      </div>

      <Card
        style={{
          borderRadius: 16,
          border: "1px solid #E5E7EB",
          boxShadow: "0 4px 16px rgba(0,0,0,0.03)",
        }}
        styles={{ body: { padding: 20 } }}
      >
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            marginBottom: 20,
          }}
        >
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: 12,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <Text style={{ fontWeight: 600, color: "#374151" }}>Course</Text>
              <Select
                value={selectedCourseId ?? undefined}
                onChange={(value) => {
                  setSelectedBadge(null);
                  setSelectedCourseId(value);
                }}
                loading={coursesLoading}
                disabled={coursesLoading || courses.length === 0}
                placeholder="Pilih course"
                style={{ minWidth: 260 }}
                options={courses.map((course) => ({
                  label: course.course_name,
                  value: course.id,
                }))}
              />
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <Text style={{ fontWeight: 600, color: "#374151" }}>Badge</Text>
              <Select
                value={selectedBadge ?? undefined}
                onChange={(value) => setSelectedBadge(value ?? null)}
                allowClear
                placeholder="Semua badge"
                style={{ minWidth: 180 }}
                options={badgeOptions}
              />
            </div>
          </div>
          <Button
            icon={<ReloadOutlined />}
            onClick={() => void reload()}
            disabled={selectedCourseId === null || loading}
          >
            Muat ulang
          </Button>
        </div>

        {renderBody()}
      </Card>
    </div>
  );
}
