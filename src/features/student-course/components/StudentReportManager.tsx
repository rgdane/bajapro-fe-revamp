"use client";

import React, { useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  App,
  Button,
  Card,
  Col,
  Progress,
  Row,
  Spin,
  Table,
  Tag,
  Typography,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import {
  ArrowLeftOutlined,
  ClockCircleFilled,
  FolderFilled,
  StarFilled,
  TrophyOutlined,
  WalletFilled,
} from "@ant-design/icons";
import { useStudentReport } from "../hooks/useStudentReport";
import type { CourseReportItem } from "../types/studentCourseTypes";

const { Title, Text } = Typography;

export interface StudentReportManagerProps {
  courseId: number;
  studentId?: number;
  backHref?: string;
  detailHref?: (subLessonId: number) => string;
  subtitle?: string;
}

export default function StudentReportManager({
  courseId,
  studentId,
  backHref,
  detailHref,
  subtitle = "Analisis detail performa dan nilai Anda dalam course ini.",
}: StudentReportManagerProps) {
  const router = useRouter();
  const { message } = App.useApp();
  const { data, loading, error } = useStudentReport(courseId, studentId);

  useEffect(() => {
    if (error) message.error(error);
  }, [error, message]);

  const detailPath = useMemo(
    () =>
      detailHref ??
      ((subLessonId: number) => `/student/report/${courseId}/${subLessonId}`),
    [detailHref, courseId],
  );

  const columns = useMemo<ColumnsType<CourseReportItem>>(
    () => [
      {
        title: "No",
        key: "index",
        width: 60,
        align: "center",
        render: (_text, _record, index) => (
          <Text style={{ fontWeight: 600, color: "#6B7280" }}>
            {index + 1}
          </Text>
        ),
      },
      {
        title: "Sub Lesson",
        key: "title",
        render: (_text, record) => (
          <Text style={{ fontWeight: 600, color: "#1F2937" }}>
            {record.sublesson.title}
          </Text>
        ),
      },
      {
        title: "Total Score",
        dataIndex: "totalScore",
        key: "totalScore",
        align: "center",
        render: (val: number) => (
          <Text style={{ fontWeight: 700, color: "#531DAB" }}>{val}</Text>
        ),
      },
      {
        title: "Read Score",
        dataIndex: "readScore",
        key: "readScore",
        align: "center",
        render: (val: number) => <Text style={{ color: "#4B5563" }}>{val}</Text>,
      },
      {
        title: "Coding Score",
        dataIndex: "codingScore",
        key: "codingScore",
        align: "center",
        render: (val: number) => <Text style={{ color: "#4B5563" }}>{val}</Text>,
      },
      {
        title: "Essay Score",
        dataIndex: "essayScore",
        key: "essayScore",
        align: "center",
        render: (val: number) => <Text style={{ color: "#4B5563" }}>{val}</Text>,
      },
      {
        title: "Status",
        dataIndex: "status",
        key: "status",
        align: "center",
        render: (status: string) => {
          if (status === "Approve" || status === "APPROVED") {
            return (
              <Tag
                style={{
                  borderRadius: 9999,
                  padding: "2px 14px",
                  background: "#D1FAE5",
                  border: "1px solid #10B981",
                  color: "#065F46",
                  fontWeight: 700,
                }}
              >
                ✓ Approve
              </Tag>
            );
          }
          return (
            <Tag
              style={{
                borderRadius: 9999,
                padding: "2px 14px",
                background: "#FEF3C7",
                border: "1px solid #FBBF24",
                color: "#92400E",
                fontWeight: 700,
              }}
            >
              Pending
            </Tag>
          );
        },
      },
      {
        title: "Action",
        key: "action",
        align: "center",
        render: (_text, record) => (
          <Button
            type="primary"
            onClick={() => router.push(detailPath(record.sublesson.id))}
            style={{
              backgroundColor: "#531DAB",
              borderRadius: 8,
              border: "none",
              fontWeight: 600,
            }}
          >
            Detail
          </Button>
        ),
      },
    ],
    [detailPath, router],
  );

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

  if (!data) return null;

  const progressPercent = data.progressPercent ?? 0;

  return (
    <div style={{ maxWidth: 1200, margin: "0 auto" }}>
      <div
        className="student-fade-up"
        style={{ marginBottom: 28 }}
      >
        <Row
          justify="space-between"
          align="middle"
          style={{ flexWrap: "wrap", gap: 16 }}
        >
          <Col>
            <Title
              level={2}
              style={{
                margin: 0,
                fontWeight: 800,
                fontSize: 28,
                color: "#1F2937",
              }}
            >
              Report Course:{" "}
              <span style={{ color: "#531DAB" }}>
                {data.course?.course_name || "Java"}
              </span>
            </Title>
            <Text style={{ color: "#6B7280", fontSize: 14 }}>
              {subtitle}
            </Text>
          </Col>
          <Col>
            <Button
              type="primary"
              icon={<ArrowLeftOutlined />}
              onClick={() => router.push(backHref ?? `/student/level/${courseId}`)}
              style={{
                backgroundColor: "#2563EB",
                borderRadius: 8,
                border: "none",
                fontWeight: 600,
                height: 38,
              }}
            >
              Kembali
            </Button>
          </Col>
        </Row>
      </div>

      <div className="student-fade-up" style={{ marginBottom: 32 }}>
        <Row gutter={[24, 24]}>
          <Col xs={24} sm={12} lg={6}>
            <Card
              variant="borderless"
              style={{
                borderRadius: 16,
                boxShadow: "0 4px 16px rgba(0,0,0,0.02)",
                height: "100%",
                border: "1px solid #E5E7EB",
              }}
              styles={{ body: { padding: 20 } }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: 16,
                  alignItems: "center",
                }}
              >
                <Text style={{ fontSize: 13, fontWeight: 700, color: "#6B7280" }}>
                  Current Badge
                </Text>
                <div
                  style={{
                    backgroundColor: "#FEF3C7",
                    padding: 6,
                    borderRadius: 8,
                    display: "flex",
                  }}
                >
                  <StarFilled style={{ color: "#FBBF24", fontSize: 14 }} />
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <TrophyOutlined style={{ fontSize: 28, color: "#FBBF24" }} />
                <Title
                  level={4}
                  style={{ margin: 0, fontWeight: 800, color: "#1F2937" }}
                >
                  {data.badge?.name || "Beginner"}
                </Title>
              </div>
            </Card>
          </Col>

          <Col xs={24} sm={12} lg={6}>
            <Card
              variant="borderless"
              style={{
                borderRadius: 16,
                boxShadow: "0 4px 16px rgba(0,0,0,0.02)",
                height: "100%",
                border: "1px solid #E5E7EB",
              }}
              styles={{ body: { padding: 20 } }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: 16,
                  alignItems: "center",
                }}
              >
                <Text style={{ fontSize: 13, fontWeight: 700, color: "#6B7280" }}>
                  Total Score
                </Text>
                <div
                  style={{
                    backgroundColor: "#D1FAE5",
                    padding: 6,
                    borderRadius: 8,
                    display: "flex",
                  }}
                >
                  <WalletFilled style={{ color: "#10B981", fontSize: 14 }} />
                </div>
              </div>
              <Title
                level={2}
                style={{ margin: 0, fontWeight: 800, color: "#1F2937" }}
              >
                {data.studentCourse?.total_score ?? 0}
              </Title>
            </Card>
          </Col>

          <Col xs={24} sm={12} lg={6}>
            <Card
              variant="borderless"
              style={{
                borderRadius: 16,
                boxShadow: "0 4px 16px rgba(0,0,0,0.02)",
                height: "100%",
                border: "1px solid #E5E7EB",
              }}
              styles={{ body: { padding: 20 } }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: 16,
                  alignItems: "center",
                }}
              >
                <Text style={{ fontSize: 13, fontWeight: 700, color: "#6B7280" }}>
                  Progress
                </Text>
                <div
                  style={{
                    backgroundColor: "#DBEAFE",
                    padding: 6,
                    borderRadius: 8,
                    display: "flex",
                  }}
                >
                  <ClockCircleFilled style={{ color: "#1E40AF", fontSize: 14 }} />
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <Progress
                  percent={progressPercent}
                  showInfo={false}
                  strokeColor="#531DAB"
                  style={{ flex: 1 }}
                />
                <Text style={{ fontWeight: 800, color: "#1F2937" }}>
                  {progressPercent}%
                </Text>
              </div>
            </Card>
          </Col>

          <Col xs={24} sm={12} lg={6}>
            <Card
              variant="borderless"
              style={{
                borderRadius: 16,
                boxShadow: "0 4px 16px rgba(0,0,0,0.02)",
                height: "100%",
                border: "1px solid #E5E7EB",
              }}
              styles={{ body: { padding: 20 } }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: 16,
                  alignItems: "center",
                }}
              >
                <Text style={{ fontSize: 13, fontWeight: 700, color: "#6B7280" }}>
                  Finished Test
                </Text>
                <div
                  style={{
                    backgroundColor: "#FCE7F3",
                    padding: 6,
                    borderRadius: 8,
                    display: "flex",
                  }}
                >
                  <FolderFilled style={{ color: "#EC4899", fontSize: 14 }} />
                </div>
              </div>
              <Title
                level={3}
                style={{ margin: 0, fontWeight: 800, color: "#1F2937" }}
              >
                {data.finishedTests ?? 0}{" "}
                <span style={{ color: "#9CA3AF", fontSize: 18, fontWeight: 500 }}>
                  / {data.totalTests ?? 0}
                </span>
              </Title>
            </Card>
          </Col>
        </Row>
      </div>

      <div className="student-fade-up">
        <Card
          variant="borderless"
          style={{
            borderRadius: 16,
            boxShadow: "0 4px 16px rgba(0,0,0,0.02)",
            border: "1px solid #E5E7EB",
            overflow: "hidden",
          }}
          styles={{ body: { padding: 0 } }}
        >
          <style>{`
            .student-report-table .ant-table-thead > tr > th {
              background-color: #EDE9FE !important;
              color: #1F2937 !important;
              font-weight: 700 !important;
              border-bottom: 2px solid #E5E7EB !important;
            }
            .student-report-table .ant-table-tbody > tr > td {
              border-bottom: 1px solid #F3F4F6 !important;
              padding: 16px !important;
            }
            .student-report-table .ant-table-row:hover > td {
              background-color: #EDE9FE20 !important;
            }
          `}</style>
          <Table<CourseReportItem>
            className="student-report-table"
            columns={columns}
            dataSource={data.reportData ?? []}
            rowKey={(record) => record.sublesson.id}
            pagination={{ pageSize: 10 }}
            scroll={{ x: 800 }}
            style={{ width: "100%" }}
          />
        </Card>
      </div>
    </div>
  );
}