"use client";

import React from "react";
import { useRouter } from "next/navigation";
import {
  Alert,
  Button,
  Card,
  Col,
  Empty,
  Row,
  Spin,
  Typography,
} from "antd";
import { BookOutlined, PlayCircleOutlined } from "@ant-design/icons";
import { useAuthUser } from "@/features/auth/hooks/useAuthUser";
import { resolveImageUrl } from "@/lib/imageUrl";
import { useTeacherCourses } from "../hooks/useTeacherCourses";

const { Title, Text, Paragraph } = Typography;

export default function TeacherCourseCatalog() {
  const router = useRouter();
  const { isAdmin } = useAuthUser();
  const { courses, loading, error } = useTeacherCourses();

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

    if (courses.length === 0) {
      return (
        <Empty
          description={
            isAdmin
              ? "Belum ada course aktif"
              : "Belum ada course untuk kelas Anda"
          }
        />
      );
    }

    return (
      <Row gutter={[24, 24]}>
        {courses.map((course) => (
          <Col xs={24} md={8} key={course.id}>
            <Card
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

              {(course.lessonCount != null ||
                course.subLessonCount != null) && (
                <div
                  style={{
                    display: "flex",
                    gap: 16,
                    marginBottom: 20,
                    flexWrap: "wrap",
                  }}
                >
                  {course.lessonCount != null && (
                    <div
                      style={{ display: "flex", alignItems: "center", gap: 6 }}
                    >
                      <BookOutlined
                        style={{ color: "#531DAB", fontSize: 14 }}
                      />
                      <Text
                        style={{
                          fontSize: 12,
                          color: "#6B7280",
                          fontWeight: 600,
                        }}
                      >
                        {course.lessonCount} Bab
                      </Text>
                    </div>
                  )}
                  {course.subLessonCount != null && (
                    <div
                      style={{ display: "flex", alignItems: "center", gap: 6 }}
                    >
                      <BookOutlined
                        style={{ color: "#531DAB", fontSize: 14 }}
                      />
                      <Text
                        style={{
                          fontSize: 12,
                          color: "#6B7280",
                          fontWeight: 600,
                        }}
                      >
                        {course.subLessonCount} Sub Bab
                      </Text>
                    </div>
                  )}
                </div>
              )}

              <Button
                type="primary"
                block
                icon={<PlayCircleOutlined />}
                onClick={() => router.push(`/teacher/materi/${course.id}`)}
                style={{
                  marginTop: "auto",
                  backgroundColor: "#531DAB",
                  borderRadius: 8,
                  fontSize: 13,
                  fontWeight: 600,
                  border: "none",
                  height: 38,
                }}
              >
                Lihat Materi
              </Button>
            </Card>
          </Col>
        ))}
      </Row>
    );
  };

  return (
    <div style={{ maxWidth: 1200, margin: "0 auto" }}>
      <div style={{ marginBottom: 28, maxWidth: 800 }}>
        <Title
          level={2}
          style={{
            fontWeight: 800,
            margin: "0 0 8px 0",
            fontSize: 28,
            color: "#1F2937",
          }}
        >
          Katalog Materi
        </Title>
        <Text style={{ fontSize: 14, color: "#6B7280" }}>
          Pilih course yang tersedia untuk kelas Anda, lalu buka level materi
          yang ingin dipelajari.
        </Text>
      </div>

      {renderContent()}
    </div>
  );
}
