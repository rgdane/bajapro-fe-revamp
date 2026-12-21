"use client";

import React, { useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  App,
  Button,
  Card,
  Col,
  Empty,
  Progress,
  Row,
  Spin,
  Typography,
} from "antd";
import {
  BookOutlined,
  PieChartOutlined,
  PlayCircleOutlined,
} from "@ant-design/icons";
import type { Course } from "@/features/course/types/courseTypes";
import { useStudentCourses } from "../hooks/useStudentCourses";
import { resolveImageUrl } from "@/lib/imageUrl";

const { Title, Text, Paragraph } = Typography;

export default function StudentCourseManager() {
  const router = useRouter();
  const { message } = App.useApp();
  const { courses, enrolled, progressMap, loading, error, enrollingId, enroll } =
    useStudentCourses();

  useEffect(() => {
    if (error) message.error(error);
  }, [error, message]);

  const handleEnroll = useCallback(
    async (course: Course) => {
      try {
        await enroll(course.id);
        message.success(`Berhasil mendaftar ${course.course_name}`);
        router.push(`/student/level/${course.id}`);
      } catch (err) {
        message.error(err instanceof Error ? err.message : "Gagal mendaftar");
      }
    },
    [enroll, message, router],
  );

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

    if (courses.length === 0) {
      return <Empty description="Belum ada course tersedia" />;
    }

    return (
      <Row gutter={[24, 24]}>
        {courses.map((course, index) => {
          const isEnrolled = !!enrolled[course.id];
          const progressVal = progressMap[course.id] ?? 0;

          return (
            <Col xs={24} md={8} key={course.id}>
              <div
                className="student-fade-up"
                style={{ animationDelay: `${index * 80}ms`, height: "100%" }}
              >
                <Card
                  className="student-course-card"
                  style={{
                    borderRadius: 16,
                    overflow: "hidden",
                    boxShadow: "0 4px 16px rgba(0,0,0,0.03)",
                    height: "100%",
                    border: "1px solid #E5E7EB",
                    backgroundColor: "#FFFFFF",
                  }}
                  styles={{
                    body: {
                      padding: 20,
                      display: "flex",
                      flexDirection: "column",
                      height: "100%",
                    },
                  }}
                >
                  {course.img_thumbnail ? (
                    <div
                      style={{
                        width: "100%",
                        height: 140,
                        borderRadius: 12,
                        background: `url(${resolveImageUrl(course.img_thumbnail)}) center/cover no-repeat`,
                        backgroundColor: "#F3F4F6",
                        marginBottom: 16,
                      }}
                    />
                  ) : (
                    <div
                      style={{
                        width: "100%",
                        height: 140,
                        background:
                          "linear-gradient(135deg, #531DAB 0%, #9254DE 100%)",
                        borderRadius: 12,
                        marginBottom: 16,
                      }}
                    />
                  )}

                <Title
                  level={4}
                  style={{
                    margin: "0 0 8px 0",
                    fontSize: 18,
                    fontWeight: 700,
                    color: "#1F2937",
                  }}
                >
                  {course.course_name}
                </Title>

                <Paragraph
                  type="secondary"
                  style={{
                    margin: "0 0 16px 0",
                    minHeight: 36,
                    fontSize: 12,
                    lineHeight: 1.5,
                    color: "#6B7280",
                  }}
                  ellipsis={{ rows: 2 }}
                >
                  {course.description}
                </Paragraph>

                <div style={{ display: "flex", gap: 16, marginBottom: 20 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <BookOutlined style={{ color: "#531DAB", fontSize: 14 }} />
                    <Text
                      style={{ fontSize: 12, color: "#6B7280", fontWeight: 600 }}
                    >
                      {course.lessonCount ?? 0} Bab
                    </Text>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <BookOutlined style={{ color: "#531DAB", fontSize: 14 }} />
                    <Text
                      style={{ fontSize: 12, color: "#6B7280", fontWeight: 600 }}
                    >
                      {course.subLessonCount ?? 0} Sub Bab
                    </Text>
                  </div>
                </div>

                <div style={{ marginTop: "auto" }}>
                  {isEnrolled ? (
                    <>
                      <div style={{ marginBottom: 16 }}>
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            marginBottom: 4,
                          }}
                        >
                          <Text
                            style={{
                              fontWeight: 700,
                              fontSize: 12,
                              color: "#1F2937",
                            }}
                          >
                            Progress
                          </Text>
                          <Text
                            style={{
                              fontWeight: 800,
                              color: "#531DAB",
                              fontSize: 12,
                            }}
                          >
                            {progressVal}%
                          </Text>
                        </div>
                        <Progress
                          percent={progressVal}
                          showInfo={false}
                          strokeColor="#531DAB"
                          trailColor="#E5E7EB"
                          size="small"
                        />
                      </div>

                      <div style={{ display: "flex", gap: 10 }}>
                        <Button
                          type="primary"
                          icon={<PlayCircleOutlined />}
                          style={{
                            flex: 1.2,
                            backgroundColor: "#531DAB",
                            borderRadius: 8,
                            fontSize: 13,
                            fontWeight: 600,
                            border: "none",
                            height: 38,
                          }}
                          onClick={() =>
                            router.push(`/student/level/${course.id}`)
                          }
                        >
                          Lanjutkan
                        </Button>
                        <Button
                          icon={<PieChartOutlined />}
                          style={{
                            flex: 1,
                            borderRadius: 8,
                            borderColor: "#531DAB",
                            color: "#531DAB",
                            fontSize: 13,
                            fontWeight: 600,
                            height: 38,
                          }}
                          onClick={() =>
                            router.push(`/student/report/${course.id}`)
                          }
                        >
                          Lihat Laporan
                        </Button>
                      </div>
                    </>
                  ) : (
                    <Button
                      type="primary"
                      block
                      loading={enrollingId === course.id}
                      style={{
                        backgroundColor: "#531DAB",
                        borderRadius: 8,
                        fontWeight: 700,
                        color: "#fff",
                        border: "none",
                        height: 40,
                      }}
                      onClick={() => void handleEnroll(course)}
                    >
                      Daftar Course
                    </Button>
                  )}
                </div>
                </Card>
              </div>
            </Col>
          );
        })}
      </Row>
    );
  };

  return (
    <div style={{ maxWidth: 1200, margin: "0 auto" }}>
      <div
        className="student-fade-up"
        style={{ marginBottom: 28, maxWidth: 800 }}
      >
        <Title
          level={2}
          style={{
            fontWeight: 800,
            margin: "0 0 8px 0",
            fontSize: 28,
            color: "#1F2937",
          }}
        >
          Mulai Belajar Sekarang!
        </Title>
        <Text style={{ fontSize: 14, color: "#6B7280" }}>
          Jelajahi berbagai course yang tersedia untuk perjalanan belajarmu.
          Pilih course yang sesuai dengan minat dan tujuanmu, lalu mulai
          belajar Java langkah demi langkah.
        </Text>
      </div>

      {renderContent()}
    </div>
  );
}