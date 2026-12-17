"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { App, Button, Card, Spin, Typography } from "antd";
import {
  ArrowLeftOutlined,
  BookOutlined,
  CheckCircleOutlined,
  LockOutlined,
  ThunderboltOutlined,
} from "@ant-design/icons";
import type { CourseLevel } from "../types/studentCourseTypes";
import { useStudentLevel } from "../hooks/useStudentLevel";

const { Title, Text, Paragraph } = Typography;

const levelIcons = ["🌿", "🚀", "🏔️", "⚡", "🌟"];
const levelIconBgs = ["#10B981", "#5B21B6", "#F59E0B", "#3B82F6", "#EC4899"];

type LevelStatus = "completed" | "active" | "locked";

function getLevelStatus(
  index: number,
  totalLevels: number,
  isEnrolled: boolean,
  progressVal: number,
): LevelStatus {
  const percentPerLevel = 100 / totalLevels;

  if (!isEnrolled || progressVal === 0) {
    return index === 0 ? "active" : "locked";
  }
  if (progressVal >= (index + 1) * percentPerLevel - 0.1) return "completed";
  if (progressVal >= index * percentPerLevel - 0.1) return "active";
  return "locked";
}

function statusConfig(status: LevelStatus) {
  return {
    completed: {
      badgeBg: "#D1FAE5",
      badgeColor: "#065F46",
      badgeLabel: "Selesai",
      badgeIcon: <CheckCircleOutlined />,
      dotColor: "#10B981",
      dotBorder: "#10B981",
      cardBorder: "1.5px solid #10B981",
      cardBg: "#FFFFFF",
      titleColor: "#1F2937",
      opacity: 1,
      outerSymbol: "{ }",
    },
    active: {
      badgeBg: "#FEF3C7",
      badgeColor: "#92400E",
      badgeLabel: "Sedang Aktif",
      badgeIcon: <ThunderboltOutlined />,
      dotColor: "#F59E0B",
      dotBorder: "#F59E0B",
      cardBorder: "2px solid #F59E0B",
      cardBg: "#FFFFFF",
      titleColor: "#531DAB",
      opacity: 1,
      outerSymbol: "⭐",
    },
    locked: {
      badgeBg: "#F3F4F6",
      badgeColor: "#9CA3AF",
      badgeLabel: "Terkunci",
      badgeIcon: <LockOutlined />,
      dotColor: "#FFFFFF",
      dotBorder: "#C4B5FD",
      cardBorder: "1px solid #E5E7EB",
      cardBg: "#FAFAFA",
      titleColor: "#6B7280",
      opacity: 0.8,
      outerSymbol: ">_",
    },
  }[status];
}

export default function StudentLevelManager({ courseId }: { courseId: number }) {
  const router = useRouter();
  const { message } = App.useApp();
  const { course, isEnrolled, progressVal, loading, enrolling, error, enroll } =
    useStudentLevel(courseId);

  useEffect(() => {
    if (error) message.error(error);
  }, [error, message]);

  const handleStartLesson = async (levelId: number, status: LevelStatus) => {
    if (status === "locked") {
      message.warning(
        "Level terkunci! Selesaikan level sebelumnya terlebih dahulu.",
      );
      return;
    }
    if (!isEnrolled) {
      try {
        await enroll();
        message.success("Berhasil mendaftar course!");
        router.push(`/student/material/${courseId}/${levelId}`);
      } catch (err) {
        message.error(err instanceof Error ? err.message : "Gagal mendaftar");
      }
    } else {
      router.push(`/student/material/${courseId}/${levelId}`);
    }
  };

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

  if (!course) {
    return (
      <div style={{ textAlign: "center", marginTop: 50 }}>
        Course tidak ditemukan
      </div>
    );
  }

  const levels = course.levels ?? [];

  return (
    <div style={{ maxWidth: 960, margin: "0 auto" }}>
      <div className="student-fade-up mb-10 text-center">
        <div className="flex justify-start mb-4">
          <Button
            type="text"
            icon={<ArrowLeftOutlined />}
            onClick={() => router.push("/student/course")}
            style={{ color: "#6B7280", fontWeight: 600 }}
          >
            Kembali ke Daftar Course
          </Button>
        </div>
        <Title
          level={2}
          style={{
            fontWeight: 800,
            margin: "0 0 10px 0",
            fontSize: "clamp(24px, 5vw, 36px)",
            color: "#1F2937",
          }}
        >
          <span style={{ color: "#531DAB" }}>Mulai</span> Petualanganmu{" "}
          <span style={{ color: "#F59E0B" }}>Sekarang!</span>
        </Title>
        <Paragraph
          style={{
            fontSize: 14,
            color: "#6B7280",
            marginBottom: 0,
            maxWidth: 500,
            margin: "0 auto",
          }}
        >
          Level menjadi tonggak pembelajaran yang membawa struktur, motivasi,
          dan hadiah di setiap tahap.
        </Paragraph>
      </div>

      <div className="relative">
        <div
          className="student-level-center-line hidden md:block absolute top-0 bottom-0"
          style={{
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 0,
            width: 0,
          }}
        />
        <div
          className="student-level-center-line block md:hidden absolute top-0 bottom-0"
          style={{ left: 18, width: 0, zIndex: 0 }}
        />

        {levels.map((level: CourseLevel, index: number) => {
          const status = getLevelStatus(
            index,
            levels.length,
            isEnrolled,
            progressVal,
          );
          const isLeft = index % 2 === 0;
          const cfg = statusConfig(status);
          const iconBg = levelIconBgs[index % levelIconBgs.length];
          const icon = levelIcons[index % levelIcons.length];

          const cardEl = (
            <div
              className={
                status !== "locked"
                  ? "student-fade-up student-level-card-hover"
                  : "student-fade-up"
              }
              style={{
                opacity: cfg.opacity,
                width: "100%",
                animationDelay: `${index * 120}ms`,
              }}
            >
              <Card
                variant="borderless"
                style={{
                  borderRadius: 20,
                  border: cfg.cardBorder,
                  background: cfg.cardBg,
                  boxShadow:
                    status === "active"
                      ? "0 12px 32px rgba(245,158,11,0.12)"
                      : "0 4px 16px rgba(0,0,0,0.04)",
                  transition: "all 0.3s ease",
                  overflow: "visible",
                }}
                styles={{ body: { padding: 20 } }}
              >
                <div className="flex items-start justify-between mb-3">
                  <div
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: "50%",
                      background: status === "locked" ? "#E5E7EB" : iconBg,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 22,
                      flexShrink: 0,
                      boxShadow:
                        status !== "locked" ? `0 6px 16px ${iconBg}40` : "none",
                    }}
                  >
                    {icon}
                  </div>
                  <span
                    style={{
                      backgroundColor: cfg.badgeBg,
                      color: cfg.badgeColor,
                      padding: "4px 10px",
                      borderRadius: 9999,
                      fontSize: 11,
                      fontWeight: 700,
                      display: "flex",
                      alignItems: "center",
                      gap: 4,
                      border: `1px solid ${cfg.badgeColor}30`,
                    }}
                  >
                    {cfg.badgeIcon} {cfg.badgeLabel}
                  </span>
                </div>

                <Title
                  level={4}
                  style={{
                    margin: "0 0 4px 0",
                    fontSize: 20,
                    fontWeight: 800,
                    color: cfg.titleColor,
                  }}
                >
                  {level.level_name}
                </Title>

                <Paragraph
                  style={{
                    fontSize: 13,
                    lineHeight: 1.6,
                    marginBottom: 14,
                    color: "#6B7280",
                  }}
                >
                  {level.description}
                </Paragraph>

                <div className="flex gap-5 mb-4">
                  <div className="flex items-center gap-1.5">
                    <BookOutlined
                      style={{
                        color: status === "locked" ? "#9CA3AF" : "#531DAB",
                        fontSize: 13,
                      }}
                    />
                    <Text
                      style={{ fontSize: 12, color: "#6B7280", fontWeight: 600 }}
                    >
                      {level.lessonCount} Lesson
                    </Text>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <BookOutlined
                      style={{
                        color: status === "locked" ? "#9CA3AF" : "#531DAB",
                        fontSize: 13,
                      }}
                    />
                    <Text
                      style={{ fontSize: 12, color: "#6B7280", fontWeight: 600 }}
                    >
                      {level.subLessonCount} Sub Lesson
                    </Text>
                  </div>
                </div>

                {status !== "locked" && (
                  <Button
                    type="primary"
                    block
                    loading={enrolling}
                    onClick={() => void handleStartLesson(level.id, status)}
                    style={{
                      background:
                        status === "completed" ? "#10B981" : "#531DAB",
                      borderRadius: 10,
                      fontWeight: 700,
                      height: 40,
                      border: "none",
                    }}
                  >
                    {status === "completed"
                      ? "Ulangi Materi"
                      : "Lanjutkan Belajar"}
                  </Button>
                )}
              </Card>
            </div>
          );

          return (
            <div key={level.id} className="relative flex mb-12">
              <div className="flex w-full md:hidden pl-12">
                <div
                  className="absolute"
                  style={{
                    left: 9,
                    top: 28,
                    width: 20,
                    height: 20,
                    borderRadius: "50%",
                    background: cfg.dotColor,
                    border: `4px solid ${cfg.dotBorder}`,
                    boxShadow:
                      status === "active"
                        ? "0 0 12px rgba(245,158,11,0.5)"
                        : "none",
                    zIndex: 2,
                  }}
                />
                {cardEl}
              </div>

              <div className="hidden md:flex w-full items-center">
                <div className="w-[calc(50%-32px)] flex justify-end pr-0">
                  {isLeft ? (
                    <div style={{ width: "100%", maxWidth: 400 }}>
                      <div
                        style={{
                          marginBottom: 8,
                          textAlign: "right",
                          fontSize: 18,
                          color:
                            status === "active" ? "#F59E0B" : "#9CA3AF",
                          paddingRight: 8,
                          fontFamily: "monospace",
                          fontWeight: 700,
                        }}
                      >
                        {cfg.outerSymbol}
                      </div>
                      {cardEl}
                    </div>
                  ) : (
                    <div
                      style={{
                        flex: 1,
                        borderBottom: "2px dashed #C4B5FD",
                        marginBottom: 4,
                      }}
                    />
                  )}
                </div>

                <div
                  style={{
                    width: 26,
                    height: 26,
                    borderRadius: "50%",
                    flexShrink: 0,
                    background: cfg.dotColor,
                    border: `4px solid ${cfg.dotBorder}`,
                    zIndex: 2,
                    boxShadow:
                      status === "active"
                        ? "0 0 16px rgba(245,158,11,0.6)"
                        : "0 2px 6px rgba(0,0,0,0.08)",
                    margin: "0 6px",
                  }}
                />

                <div className="w-[calc(50%-32px)] flex justify-start pl-0">
                  {!isLeft ? (
                    <div style={{ width: "100%", maxWidth: 400 }}>
                      <div
                        style={{
                          marginBottom: 8,
                          textAlign: "left",
                          fontSize: 18,
                          color:
                            status === "active" ? "#F59E0B" : "#9CA3AF",
                          paddingLeft: 8,
                          fontFamily: "monospace",
                          fontWeight: 700,
                        }}
                      >
                        {cfg.outerSymbol}
                      </div>
                      {cardEl}
                    </div>
                  ) : (
                    <div
                      style={{
                        flex: 1,
                        borderBottom: "2px dashed #C4B5FD",
                        marginBottom: 4,
                      }}
                    />
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}