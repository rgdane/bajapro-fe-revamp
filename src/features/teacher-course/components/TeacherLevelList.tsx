"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Alert,
  Button,
  Card,
  Empty,
  Spin,
  Typography,
} from "antd";
import {
  ArrowLeftOutlined,
  BookOutlined,
  PlayCircleOutlined,
} from "@ant-design/icons";
import { studentCourseServices } from "@/features/student-course/services/studentCourseServices";
import type { CourseDetail } from "@/features/student-course/types/studentCourseTypes";

const { Title, Text, Paragraph } = Typography;

function toErrorMessage(err: unknown, fallback: string): string {
  return err instanceof Error ? err.message : fallback;
}

export default function TeacherLevelList({ courseId }: { courseId: number }) {
  const router = useRouter();
  const [course, setCourse] = useState<CourseDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    void (async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await studentCourseServices.getCourseDetail(courseId);
        if (active) setCourse(res.data ?? null);
      } catch (err) {
        if (active) {
          setError(toErrorMessage(err, "Gagal memuat detail course"));
        }
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [courseId]);

  const levels = course?.levels ?? [];

  const renderContent = () => {
    if (loading) {
      return (
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            height: "60vh",
          }}
        >
          <Spin size="large" />
        </div>
      );
    }

    if (error) {
      return <Alert type="error" showIcon message={error} />;
    }

    if (!course) {
      return <Empty description="Course tidak ditemukan" />;
    }

    if (levels.length === 0) {
      return <Empty description="Belum ada level pada course ini" />;
    }

    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {levels.map((level) => (
          <Card
            key={level.id}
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
                justifyContent: "space-between",
                alignItems: "center",
                gap: 16,
                flexWrap: "wrap",
              }}
            >
              <div style={{ flex: 1, minWidth: 220 }}>
                <Title
                  level={4}
                  style={{
                    margin: "0 0 6px 0",
                    fontSize: 18,
                    fontWeight: 700,
                    color: "#1F2937",
                  }}
                >
                  {level.level_name}
                </Title>

                <Paragraph
                  type="secondary"
                  style={{
                    margin: "0 0 12px 0",
                    fontSize: 13,
                    lineHeight: 1.6,
                    color: "#6B7280",
                  }}
                  ellipsis={{ rows: 2 }}
                >
                  {level.description}
                </Paragraph>

                <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
                  <div
                    style={{ display: "flex", alignItems: "center", gap: 6 }}
                  >
                    <BookOutlined style={{ color: "#531DAB", fontSize: 13 }} />
                    <Text
                      style={{
                        fontSize: 12,
                        color: "#6B7280",
                        fontWeight: 600,
                      }}
                    >
                      {level.lessonCount ?? 0} Lesson
                    </Text>
                  </div>
                  <div
                    style={{ display: "flex", alignItems: "center", gap: 6 }}
                  >
                    <BookOutlined style={{ color: "#531DAB", fontSize: 13 }} />
                    <Text
                      style={{
                        fontSize: 12,
                        color: "#6B7280",
                        fontWeight: 600,
                      }}
                    >
                      {level.subLessonCount ?? 0} Sub Lesson
                    </Text>
                  </div>
                </div>
              </div>

              <Button
                type="primary"
                icon={<PlayCircleOutlined />}
                onClick={() =>
                  router.push(`/teacher/materi/${courseId}/${level.id}`)
                }
                style={{
                  backgroundColor: "#531DAB",
                  borderRadius: 8,
                  fontWeight: 600,
                  border: "none",
                  height: 40,
                }}
              >
                Buka Materi
              </Button>
            </div>
          </Card>
        ))}
      </div>
    );
  };

  return (
    <div style={{ maxWidth: 1000, margin: "0 auto" }}>
      <Button
        type="text"
        icon={<ArrowLeftOutlined />}
        onClick={() => router.push("/teacher/materi")}
        style={{ color: "#6B7280", fontWeight: 600, marginBottom: 16 }}
      >
        Kembali ke Katalog
      </Button>

      <div style={{ marginBottom: 24 }}>
        <Title
          level={2}
          style={{
            fontWeight: 800,
            margin: "0 0 8px 0",
            fontSize: 28,
            color: "#1F2937",
          }}
        >
          {course?.course_name ?? "Materi Course"}
        </Title>
        {course?.description ? (
          <Text style={{ fontSize: 14, color: "#6B7280" }}>
            {course.description}
          </Text>
        ) : null}
      </div>

      {renderContent()}
    </div>
  );
}
