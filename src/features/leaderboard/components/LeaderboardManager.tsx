"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Button,
  Card,
  Empty,
  Radio,
  Select,
  Spin,
  Tag,
  Typography,
} from "antd";
import {
  FileExcelOutlined,
  FilePdfOutlined,
  ReloadOutlined,
  TrophyFilled,
  UserOutlined,
} from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import { Table } from "@/components/ui/Table";
import { courseServices } from "@/features/course/services/courseServices";
import { kelasServices } from "@/features/kelas/services/kelasServices";
import { schoolServices } from "@/features/school/services/schoolServices";
import { useAuthUser } from "@/features/auth/hooks/useAuthUser";
import type { Course } from "@/features/course/types/courseTypes";
import type { Kelas } from "@/features/kelas/types/kelasTypes";
import type { School } from "@/features/school/types/schoolTypes";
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
  const [classes, setClasses] = useState<Kelas[]>([]);
  const [schools, setSchools] = useState<School[]>([]);
  const [coursesLoading, setCoursesLoading] = useState(true);
  const [coursesError, setCoursesError] = useState<string | null>(null);
  const [selectedCourseId, setSelectedCourseId] = useState<number | null>(null);
  const [selectedBadge, setSelectedBadge] = useState<string | null>(null);
  const [rankingType, setRankingType] = useState<"global" | "class">("global");
  const [schoolId, setSchoolId] = useState<number | null>(null);
  const [classId, setClassId] = useState<number | null>(null);

  useEffect(() => {
    if (!user) return;
    let active = true;

    void (async () => {
      setCoursesLoading(true);
      setCoursesError(null);
      try {
        const [courseRes, classRes, schoolRes] = await Promise.all([
          courseServices.getCourses(),
          kelasServices.getClasses(
            user.role === "teacher" ? { teacher_id: user.id } : {},
          ),
          schoolServices.getSchools(),
        ]);
        if (!active) return;
        const items = (courseRes.data ?? []).filter(
          (course) => course.isactive !== false,
        );
        setCourses(items);
        setClasses(classRes.data ?? []);
        setSchools(schoolRes.data ?? []);
        setSelectedCourseId((current) => current ?? items[0]?.id ?? null);
      } catch (err) {
        if (!active) return;
        setCoursesError(
          err instanceof Error ? err.message : "Gagal memuat filter leaderboard",
        );
      } finally {
        if (active) setCoursesLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [user]);

  const effectiveClassId = rankingType === "class" ? classId : null;
  const effectiveCourseId =
    rankingType === "class" && !classId ? null : selectedCourseId;
  const { data, loading, error, reload } = useLeaderboard(
    effectiveCourseId,
    effectiveClassId,
  );

  const filteredClasses = useMemo(
    () =>
      schoolId
        ? classes.filter((kelas) => kelas.school_id === schoolId)
        : [],
    [classes, schoolId],
  );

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

  const exportExcel = () => {
    if (filteredData.length === 0) {
      return;
    }

    const escapeHtml = (value: string | number) =>
      String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;");

    const rows = filteredData
      .map(
        (entry) => `
          <tr>
            <td>${entry.rank}</td>
            <td>${escapeHtml(entry.name)}</td>
            <td>${escapeHtml(entry.badge_name || "-")}</td>
            <td>${entry.reading_score}</td>
            <td>${entry.coding_score}</td>
            <td>${entry.essay_score}</td>
            <td>${entry.total_score}</td>
          </tr>`,
      )
      .join("");

    const table = `
      <html>
        <head><meta charset="UTF-8" /></head>
        <body>
          <table border="1">
            <thead>
              <tr>
                <th>Rank</th><th>Nama</th><th>Badge</th>
                <th>Reading</th><th>Coding</th><th>Essay</th><th>Total</th>
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
        </body>
      </html>`;

    const blob = new Blob([table], {
      type: "application/vnd.ms-excel;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "leaderboard.xls";
    link.click();
    URL.revokeObjectURL(url);
  };

  const exportPdf = async () => {
    if (filteredData.length === 0) {
      return;
    }
    const { jsPDF } = await import("jspdf");
    const autoTable = (await import("jspdf-autotable")).default;
    const doc = new jsPDF();
    doc.text("Leaderboard BAJAPRO", 14, 16);
    autoTable(doc, {
      startY: 22,
      head: [["Rank", "Nama", "Badge", "Reading", "Coding", "Essay", "Total"]],
      body: filteredData.map((entry) => [
        entry.rank,
        entry.name,
        entry.badge_name || "-",
        entry.reading_score,
        entry.coding_score,
        entry.essay_score,
        entry.total_score,
      ]),
    });
    doc.save("leaderboard.pdf");
  };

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
            <Empty
              description={
                rankingType === "class" && !schoolId
                  ? "Pilih sekolah terlebih dahulu"
                  : rankingType === "class" && !classId
                    ? "Pilih kelas terlebih dahulu"
                    : "Belum ada peserta di course ini"
              }
            />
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
              <Text style={{ fontWeight: 600, color: "#374151" }}>Ranking</Text>
              <Radio.Group
                value={rankingType}
                optionType="button"
                onChange={(event) => {
                  const next = event.target.value as "global" | "class";
                  setRankingType(next);
                  setSelectedBadge(null);
                  if (next === "global") {
                    setSchoolId(null);
                    setClassId(null);
                  }
                }}
              >
                <Radio.Button value="global">Global</Radio.Button>
                <Radio.Button value="class">Kelas</Radio.Button>
              </Radio.Group>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <Text style={{ fontWeight: 600, color: "#374151" }}>Sekolah</Text>
              <Select
                value={schoolId ?? undefined}
                onChange={(value) => {
                  setSchoolId(value);
                  setClassId(null);
                  setSelectedBadge(null);
                }}
                disabled={rankingType !== "class"}
                placeholder="Pilih sekolah"
                showSearch
                optionFilterProp="label"
                style={{ minWidth: 220 }}
                options={schools
                  .filter((school) =>
                    classes.some((kelas) => kelas.school_id === school.id),
                  )
                  .map((school) => ({
                    label: school.school_name,
                    value: school.id,
                  }))}
              />
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <Text style={{ fontWeight: 600, color: "#374151" }}>Kelas</Text>
              <Select
                value={classId ?? undefined}
                onChange={(value) => {
                  setClassId(value);
                  setSelectedBadge(null);
                }}
                disabled={rankingType !== "class" || !schoolId}
                placeholder={
                  rankingType === "class" && !schoolId
                    ? "Pilih sekolah dahulu"
                    : "Pilih kelas"
                }
                showSearch
                optionFilterProp="label"
                style={{ minWidth: 200 }}
                options={filteredClasses.map((kelas) => ({
                  label: kelas.class_name,
                  value: kelas.id,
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
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <Button
              icon={<ReloadOutlined />}
              onClick={() => void reload()}
              disabled={effectiveCourseId === null || loading}
            >
              Muat ulang
            </Button>
            <Button
              icon={<FileExcelOutlined />}
              onClick={exportExcel}
              disabled={filteredData.length === 0}
            >
              Excel
            </Button>
            <Button
              icon={<FilePdfOutlined />}
              onClick={() => void exportPdf()}
              disabled={filteredData.length === 0}
            >
              PDF
            </Button>
          </div>
        </div>

        {renderBody()}
      </Card>
    </div>
  );
}
