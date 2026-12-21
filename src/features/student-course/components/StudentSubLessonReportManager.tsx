"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  App,
  Avatar,
  Button,
  Card,
  Col,
  Input,
  Modal,
  Row,
  Spin,
  Tabs,
  Tag,
  Typography,
} from "antd";
import {
  ArrowLeftOutlined,
  CheckOutlined,
  CloseCircleOutlined,
  EditOutlined,
  ExclamationCircleFilled,
} from "@ant-design/icons";
import { useAuthUser } from "@/features/auth/hooks/useAuthUser";
import { useStudentSubLessonReport } from "../hooks/useStudentSubLessonReport";
import type { SubLessonReportEssayDetail } from "../types/studentCourseTypes";

const { Title, Text, Paragraph } = Typography;
const { TextArea } = Input;

export interface StudentSubLessonReportManagerProps {
  courseId: number;
  subLessonId: number;
  studentId?: number;
  readOnly?: boolean;
  backHref?: string;
}

export default function StudentSubLessonReportManager({
  courseId,
  subLessonId,
  studentId,
  readOnly = false,
  backHref,
}: StudentSubLessonReportManagerProps) {
  const router = useRouter();
  const { message } = App.useApp();
  const { isTeacher, isAdmin } = useAuthUser();
  const { data, loading, error, updating, updateEssayAnswer, reviewEssayAnswer } =
    useStudentSubLessonReport(courseId, subLessonId, studentId);

  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingAnswer, setEditingAnswer] =
    useState<SubLessonReportEssayDetail | null>(null);
  const [newAnswerText, setNewAnswerText] = useState("");

  const [reviewTarget, setReviewTarget] =
    useState<SubLessonReportEssayDetail | null>(null);
  const [reviewNotes, setReviewNotes] = useState("");

  const canReview =
    readOnly && (isTeacher || isAdmin) && Boolean(studentId);

  const openReviewModal = (record: SubLessonReportEssayDetail) => {
    setReviewTarget(record);
    setReviewNotes(record.answer?.teacher_notes ?? "");
  };

  const handleSubmitReview = async (isApproved: boolean) => {
    if (!reviewTarget?.answer) return;
    try {
      await reviewEssayAnswer(reviewTarget.answer.id, isApproved, reviewNotes.trim());
      message.success(
        isApproved
          ? "Jawaban disetujui!"
          : "Persetujuan jawaban dibatalkan.",
      );
      setReviewTarget(null);
    } catch (e) {
      message.error(e instanceof Error ? e.message : "Gagal menyimpan penilaian.");
    }
  };

  useEffect(() => {
    if (error) message.error(error);
  }, [error, message]);

  const handleEditClick = (record: SubLessonReportEssayDetail) => {
    setEditingAnswer(record);
    setNewAnswerText(record.answer?.answer || "");
    setIsModalVisible(true);
  };

  const handleUpdateAnswer = async () => {
    if (!editingAnswer?.answer) return;
    try {
      await updateEssayAnswer(editingAnswer.answer.id, newAnswerText);
      message.success("Jawaban berhasil diubah!");
      setIsModalVisible(false);
    } catch (e) {
      message.error(e instanceof Error ? e.message : "Gagal mengubah jawaban.");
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

  if (!data) return null;

  const errorLogs = (data.codeLogs || []).filter((log) => log.is_error);
  const successLogs = (data.codeLogs || []).filter((log) => !log.is_error);

  const getInitials = (name: string) => {
    if (!name) return "S";
    return name.substring(0, 2).toUpperCase();
  };

  const codeBlock =
    data.codeAnswer?.answer || data.codeQuestion?.hint || "";

  return (
    <div style={{ maxWidth: 1200, margin: "0 auto" }}>
      <Card
        variant="borderless"
        style={{
          borderRadius: 16,
          background: "linear-gradient(135deg, #531DAB 0%, #391085 100%)",
          color: "#FFFFFF",
          marginBottom: 28,
          boxShadow: "0 4px 20px rgba(83, 29, 171, 0.15)",
        }}
        styles={{ body: { padding: 24 } }}
      >
        <Row
          justify="space-between"
          align="middle"
          style={{ flexWrap: "wrap", gap: 16 }}
        >
          <Col>
            <Text
              style={{
                fontSize: 12,
                color: "rgba(255, 255, 255, 0.75)",
                textTransform: "uppercase",
                fontWeight: 700,
                letterSpacing: 1,
              }}
            >
              Course: {data.course?.course_name || "Java"}
            </Text>
            <Title
              level={3}
              style={{ margin: "4px 0 0 0", color: "#FFFFFF", fontWeight: 800 }}
            >
              {data.sublesson?.title}
            </Title>
          </Col>
          <Col>
            <Button
              type="text"
              icon={<ArrowLeftOutlined />}
              onClick={() => router.push(backHref ?? `/student/report/${courseId}`)}
              style={{
                color: "#FFFFFF",
                fontWeight: 700,
                display: "flex",
                alignItems: "center",
                gap: 4,
              }}
            >
              Kembali
            </Button>
          </Col>
        </Row>
      </Card>

      <Row gutter={[20, 20]} style={{ marginBottom: 32 }}>
        <Col xs={24} sm={12} lg={6}>
          <Card
            variant="borderless"
            style={{
              borderRadius: 16,
              backgroundColor: "#D1FAE5",
              height: "100%",
              boxShadow: "0 4px 12px rgba(16, 185, 129, 0.05)",
            }}
            styles={{ body: { padding: 20, textAlign: "center" } }}
          >
            <Text
              style={{
                fontSize: 12,
                fontWeight: 700,
                color: "#065F46",
                display: "block",
                marginBottom: 8,
                textTransform: "uppercase",
              }}
            >
              Reading Score
            </Text>
            <Title level={2} style={{ margin: 0, fontWeight: 900, color: "#065F46" }}>
              {data.readScore || 0}
            </Title>
          </Card>
        </Col>

        <Col xs={24} sm={12} lg={6}>
          <Card
            variant="borderless"
            style={{
              borderRadius: 16,
              backgroundColor: "#EDE9FE",
              height: "100%",
              boxShadow: "0 4px 12px rgba(83, 29, 171, 0.05)",
            }}
            styles={{ body: { padding: 20, textAlign: "center" } }}
          >
            <Text
              style={{
                fontSize: 12,
                fontWeight: 700,
                color: "#531DAB",
                display: "block",
                marginBottom: 8,
                textTransform: "uppercase",
              }}
            >
              Coding Score
            </Text>
            <Title level={2} style={{ margin: 0, fontWeight: 900, color: "#531DAB" }}>
              {data.codingScore || 0}
            </Title>
          </Card>
        </Col>

        <Col xs={24} sm={12} lg={6}>
          <Card
            variant="borderless"
            style={{
              borderRadius: 16,
              backgroundColor: "#FEF3C7",
              height: "100%",
              boxShadow: "0 4px 12px rgba(245, 158, 11, 0.05)",
            }}
            styles={{ body: { padding: 20, textAlign: "center" } }}
          >
            <Text
              style={{
                fontSize: 12,
                fontWeight: 700,
                color: "#92400E",
                display: "block",
                marginBottom: 8,
                textTransform: "uppercase",
              }}
            >
              Essay Score
            </Text>
            <Title level={2} style={{ margin: 0, fontWeight: 900, color: "#92400E" }}>
              {data.essayScore || 0}
            </Title>
          </Card>
        </Col>

        <Col xs={24} sm={12} lg={6}>
          <Card
            variant="borderless"
            style={{
              borderRadius: 16,
              backgroundColor: "#F59E0B",
              height: "100%",
              boxShadow: "0 8px 20px rgba(245, 158, 11, 0.2)",
            }}
            styles={{ body: { padding: 20, textAlign: "center" } }}
          >
            <Text
              style={{
                fontSize: 12,
                fontWeight: 800,
                color: "#FFFFFF",
                display: "block",
                marginBottom: 8,
                textTransform: "uppercase",
              }}
            >
              Total Score
            </Text>
            <Title level={2} style={{ margin: 0, fontWeight: 900, color: "#FFFFFF" }}>
              {data.totalScore || 0}
            </Title>
          </Card>
        </Col>
      </Row>

      <Card
        variant="borderless"
        style={{
          borderRadius: 16,
          boxShadow: "0 4px 16px rgba(0,0,0,0.02)",
          border: "1px solid #E5E7EB",
          backgroundColor: "#FFFFFF",
          marginBottom: 32,
        }}
        styles={{ body: { padding: 32 } }}
      >
        {data.codeQuestion && (
          <div
            style={{
              marginBottom: 32,
              borderBottom: "1px solid #F3F4F6",
              paddingBottom: 24,
            }}
          >
            <Text
              style={{
                display: "block",
                fontSize: 11,
                color: "#6B7280",
                textTransform: "uppercase",
                fontWeight: 700,
                marginBottom: 4,
              }}
            >
              Soal
            </Text>
            <Title
              level={4}
              style={{ color: "#531DAB", fontWeight: 800, margin: "0 0 16px 0" }}
            >
              Studi Kasus
            </Title>
            <div
              style={{
                fontSize: 14,
                lineHeight: 1.6,
                color: "#4B5563",
                marginBottom: 20,
              }}
              dangerouslySetInnerHTML={{ __html: data.codeQuestion.code_question }}
            />

            {codeBlock && (
              <div
                style={{
                  backgroundColor: "#1E1E1E",
                  borderRadius: 8,
                  padding: 16,
                  fontFamily: "monospace",
                  whiteSpace: "pre-wrap",
                  color: "#FFFFFF",
                  fontSize: 13,
                  lineHeight: 1.6,
                }}
              >
                {codeBlock}
              </div>
            )}
          </div>
        )}

        <style>{`
          .report-tabs .ant-tabs-nav::before { border-bottom: 2px solid #F3F4F6 !important; }
          .report-tabs .ant-tabs-tab { font-size: 15px !important; font-weight: 600 !important; color: #6B7280 !important; }
          .report-tabs .ant-tabs-tab-active .ant-tabs-tab-btn { color: #531DAB !important; }
          .report-tabs .ant-tabs-ink-bar { background: #531DAB !important; height: 3px !important; }
        `}</style>
        <Tabs
          className="report-tabs"
          defaultActiveKey="1"
          items={[
            {
              key: "1",
              label: "Code Test Report",
              children: (
                <div style={{ paddingTop: 20 }}>
                  <div style={{ marginBottom: 28 }}>
                    <Text
                      style={{
                        display: "block",
                        marginBottom: 12,
                        fontWeight: 700,
                        color: "#374151",
                        fontSize: 14,
                      }}
                    >
                      Test Summary
                    </Text>
                    <Row gutter={[16, 16]}>
                      <Col xs={8}>
                        <div
                          style={{
                            border: "1px solid #EF4444",
                            padding: 12,
                            borderRadius: 10,
                            textAlign: "center",
                            backgroundColor: "#FEF2F2",
                          }}
                        >
                          <Text
                            style={{
                              fontSize: 11,
                              color: "#EF4444",
                              display: "block",
                              fontWeight: 700,
                              textTransform: "uppercase",
                            }}
                          >
                            Errors
                          </Text>
                          <Text style={{ fontSize: 18, fontWeight: 800, color: "#EF4444" }}>
                            {errorLogs.length}
                          </Text>
                        </div>
                      </Col>
                      <Col xs={8}>
                        <div
                          style={{
                            border: "1px solid #0F766E",
                            padding: 12,
                            borderRadius: 10,
                            textAlign: "center",
                            backgroundColor: "#F0FDFA",
                          }}
                        >
                          <Text
                            style={{
                              fontSize: 11,
                              color: "#0F766E",
                              display: "block",
                              fontWeight: 700,
                              textTransform: "uppercase",
                            }}
                          >
                            Success
                          </Text>
                          <Text style={{ fontSize: 18, fontWeight: 800, color: "#0F766E" }}>
                            {successLogs.length}
                          </Text>
                        </div>
                      </Col>
                      <Col xs={8}>
                        <div
                          style={{
                            border: "1px solid #531DAB",
                            padding: 12,
                            borderRadius: 10,
                            textAlign: "center",
                            backgroundColor: "#F5F3FF",
                          }}
                        >
                          <Text
                            style={{
                              fontSize: 11,
                              color: "#531DAB",
                              display: "block",
                              fontWeight: 700,
                              textTransform: "uppercase",
                            }}
                          >
                            Score
                          </Text>
                          <Text style={{ fontSize: 18, fontWeight: 800, color: "#531DAB" }}>
                            {data.codingScore}
                          </Text>
                        </div>
                      </Col>
                    </Row>
                  </div>

                  <Text
                    style={{
                      display: "block",
                      marginBottom: 12,
                      fontWeight: 700,
                      color: "#374151",
                      fontSize: 14,
                    }}
                  >
                    Exercise Logs
                  </Text>

                  <div
                    style={{
                      backgroundColor: "#1E1E1E",
                      borderRadius: 12,
                      padding: 24,
                      boxShadow: "inset 0 2px 8px rgba(0,0,0,0.15)",
                      maxHeight: 400,
                      overflowY: "auto",
                    }}
                  >
                    {errorLogs.map((log) => (
                      <div
                        key={log.id}
                        style={{
                          marginBottom: 20,
                          borderBottom: "1px solid #333333",
                          paddingBottom: 16,
                        }}
                      >
                        <Tag
                          color="error"
                          style={{
                            borderRadius: 9999,
                            padding: "2px 12px",
                            marginBottom: 8,
                            fontWeight: 700,
                          }}
                        >
                          Error
                        </Tag>
                        <pre
                          style={{
                            margin: 0,
                            color: "#F87171",
                            fontSize: 13,
                            fontFamily: "monospace",
                            whiteSpace: "pre-wrap",
                            lineHeight: 1.6,
                          }}
                        >
                          {log.message}
                        </pre>
                      </div>
                    ))}

                    {successLogs.map((log) => (
                      <div
                        key={log.id}
                        style={{
                          marginBottom: 20,
                          borderBottom: "1px solid #333333",
                          paddingBottom: 16,
                        }}
                      >
                        <Tag
                          color="success"
                          style={{
                            borderRadius: 9999,
                            padding: "2px 12px",
                            marginBottom: 8,
                            fontWeight: 700,
                          }}
                        >
                          Success
                        </Tag>
                        <pre
                          style={{
                            margin: 0,
                            color: "#34D399",
                            fontSize: 13,
                            fontFamily: "monospace",
                            whiteSpace: "pre-wrap",
                            lineHeight: 1.6,
                          }}
                        >
                          {log.message}
                        </pre>
                      </div>
                    ))}

                    {(!data.codeLogs || data.codeLogs.length === 0) && (
                      <div style={{ textAlign: "center", padding: "24px 0" }}>
                        <Text style={{ color: "#9CA3AF" }}>
                          Tidak ada log untuk code ini.
                        </Text>
                      </div>
                    )}
                  </div>
                </div>
              ),
            },
            {
              key: "2",
              label: "Essay Test Report",
              children: (
                <div style={{ paddingTop: 20 }}>
                  {data.essayDetails && data.essayDetails.length > 0 ? (
                    data.essayDetails.map((record, index) => {
                      const isApproved = record.answer?.is_approved_by_teacher;
                      const hasClass = !!data.user?.class_id;
                      const answerKey = record.question.answer_key;

                      return (
                        <Card
                          key={record.question.id}
                          variant="borderless"
                          style={{
                            borderRadius: 12,
                            border: "1px solid #E5E7EB",
                            marginBottom: 20,
                            backgroundColor: "#FFFFFF",
                            boxShadow: "0 2px 8px rgba(0,0,0,0.01)",
                          }}
                          styles={{ body: { padding: 20 } }}
                        >
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                              marginBottom: 16,
                              flexWrap: "wrap",
                              gap: 10,
                            }}
                          >
                            <span
                              style={{
                                backgroundColor: "#EDE9FE",
                                color: "#531DAB",
                                padding: "3px 12px",
                                borderRadius: 9999,
                                fontSize: 11,
                                fontWeight: 700,
                              }}
                            >
                              Question {index + 1}
                            </span>

                            <span
                              style={{
                                backgroundColor: "#D1FAE5",
                                color: "#065F46",
                                padding: "3px 12px",
                                borderRadius: 9999,
                                fontSize: 11,
                                fontWeight: 700,
                              }}
                            >
                              Score: {record.score || 0}
                            </span>
                          </div>

                          <div
                            style={{
                              fontSize: 15,
                              color: "#1F2937",
                              fontWeight: 600,
                              marginBottom: 20,
                              lineHeight: 1.5,
                            }}
                            dangerouslySetInnerHTML={{
                              __html: record.question.essay_question,
                            }}
                          />

                          <Row gutter={[16, 16]}>
                            <Col xs={24} md={answerKey ? 12 : 24}>
                              <Card
                                variant="borderless"
                                style={{
                                  backgroundColor: "#F9FAFB",
                                  borderRadius: 8,
                                  border: "1px solid #E5E7EB",
                                  height: "100%",
                                }}
                                styles={{ body: { padding: 16 } }}
                              >
                                <div
                                  style={{
                                    display: "flex",
                                    gap: 10,
                                    alignItems: "flex-start",
                                  }}
                                >
                                  <Avatar
                                    style={{
                                      backgroundColor: "#F59E0B",
                                      color: "#FFFFFF",
                                      fontWeight: 700,
                                    }}
                                  >
                                    {getInitials(data.user?.name || "Pelajar")}
                                  </Avatar>
                                  <div style={{ flex: 1 }}>
                                    <Text
                                      style={{
                                        display: "block",
                                        fontSize: 11,
                                        fontWeight: 700,
                                        color: "#6B7280",
                                        textTransform: "uppercase",
                                        marginBottom: 6,
                                      }}
                                    >
                                      Your Answer
                                    </Text>
                                    <Paragraph
                                      style={{
                                        margin: 0,
                                        color: "#1F2937",
                                        fontSize: 13,
                                        lineHeight: 1.5,
                                      }}
                                    >
                                      {record.answer?.answer || "-"}
                                    </Paragraph>
                                  </div>
                                </div>
                              </Card>
                            </Col>

                            {answerKey && (
                              <Col xs={24} md={12}>
                                <Card
                                  variant="borderless"
                                  style={{
                                    backgroundColor: "#ECFDF5",
                                    borderRadius: 8,
                                    border: "1px solid #A7F3D0",
                                    height: "100%",
                                  }}
                                  styles={{ body: { padding: 16 } }}
                                >
                                  <div
                                    style={{
                                      display: "flex",
                                      gap: 10,
                                      alignItems: "flex-start",
                                    }}
                                  >
                                    <Avatar
                                      style={{
                                        backgroundColor: "#10B981",
                                        color: "#FFFFFF",
                                        fontWeight: 700,
                                      }}
                                    >
                                      <CheckOutlined />
                                    </Avatar>
                                    <div style={{ flex: 1 }}>
                                      <Text
                                        style={{
                                          display: "block",
                                          fontSize: 11,
                                          fontWeight: 700,
                                          color: "#047857",
                                          textTransform: "uppercase",
                                          marginBottom: 6,
                                        }}
                                      >
                                        Answer Key
                                      </Text>
                                      <Paragraph
                                        style={{
                                          margin: 0,
                                          color: "#065F46",
                                          fontSize: 13,
                                          lineHeight: 1.5,
                                        }}
                                      >
                                        {answerKey}
                                      </Paragraph>
                                    </div>
                                  </div>
                                </Card>
                              </Col>
                            )}
                          </Row>

                          {record.answer?.teacher_notes && (
                            <div style={{ marginTop: 16 }}>
                              <Card
                                variant="borderless"
                                style={{
                                  backgroundColor: "#FEF2F2",
                                  borderRadius: 8,
                                  border: "1px solid #FEE2E2",
                                }}
                                styles={{ body: { padding: "12px 16px" } }}
                              >
                                <div
                                  style={{
                                    display: "flex",
                                    gap: 8,
                                    alignItems: "center",
                                    color: "#EF4444",
                                  }}
                                >
                                  <ExclamationCircleFilled style={{ fontSize: 14 }} />
                                  <Text style={{ fontSize: 12, fontWeight: 700 }}>
                                    Teacher Notes:
                                  </Text>
                                </div>
                                <Text
                                  style={{
                                    display: "block",
                                    fontSize: 13,
                                    color: "#DC2626",
                                    marginTop: 4,
                                    paddingLeft: 22,
                                  }}
                                >
                                  {record.answer.teacher_notes}
                                </Text>
                              </Card>
                            </div>
                          )}

                          {!readOnly && hasClass && !isApproved && record.answer && (
                            <div
                              style={{
                                marginTop: 16,
                                display: "flex",
                                justifyContent: "flex-end",
                              }}
                            >
                              <Button
                                type="default"
                                icon={<EditOutlined />}
                                onClick={() => handleEditClick(record)}
                                style={{
                                  borderColor: "#531DAB",
                                  color: "#531DAB",
                                  borderRadius: 8,
                                  fontWeight: 600,
                                }}
                              >
                                Edit Jawaban
                              </Button>
                            </div>
                          )}

                          {canReview && record.answer && (
                            <div
                              style={{
                                marginTop: 16,
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                                gap: 12,
                                flexWrap: "wrap",
                              }}
                            >
                              <Tag
                                color={isApproved ? "success" : "warning"}
                                style={{
                                  borderRadius: 9999,
                                  fontWeight: 700,
                                  margin: 0,
                                }}
                              >
                                {isApproved ? "Disetujui" : "Menunggu Penilaian"}
                              </Tag>
                              {isApproved ? (
                                <Button
                                  danger
                                  icon={<CloseCircleOutlined />}
                                  onClick={() => openReviewModal(record)}
                                  loading={updating}
                                  style={{ borderRadius: 8, fontWeight: 600 }}
                                >
                                  Batalkan Persetujuan
                                </Button>
                              ) : (
                                <Button
                                  type="primary"
                                  icon={<CheckOutlined />}
                                  onClick={() => openReviewModal(record)}
                                  loading={updating}
                                  style={{
                                    backgroundColor: "#531DAB",
                                    borderColor: "#531DAB",
                                    borderRadius: 8,
                                    fontWeight: 600,
                                  }}
                                >
                                  Setujui Jawaban
                                </Button>
                              )}
                            </div>
                          )}
                        </Card>
                      );
                    })
                  ) : (
                    <div style={{ textAlign: "center", padding: "24px 0" }}>
                      <Text style={{ color: "#9CA3AF" }}>Tidak ada detail essay.</Text>
                    </div>
                  )}
                </div>
              ),
            },
          ]}
        />
      </Card>

      <Modal
        title="Edit Jawaban Essay"
        open={isModalVisible}
        onCancel={() => setIsModalVisible(false)}
        footer={[
          <Button
            key="cancel"
            onClick={() => setIsModalVisible(false)}
            style={{ borderRadius: 8 }}
          >
            Batal
          </Button>,
          <Button
            key="submit"
            type="primary"
            loading={updating}
            onClick={() => void handleUpdateAnswer()}
            style={{
              backgroundColor: "#531DAB",
              borderColor: "#531DAB",
              borderRadius: 8,
            }}
          >
            Simpan Perubahan
          </Button>,
        ]}
      >
        <div style={{ marginBottom: 16 }}>
          <Text style={{ fontWeight: 600, display: "block", marginBottom: 8 }}>
            Pertanyaan:
          </Text>
          <div
            dangerouslySetInnerHTML={{
              __html: editingAnswer?.question?.essay_question || "",
            }}
            style={{ fontSize: 14, color: "#374151" }}
          />
        </div>
        <div>
          <Text style={{ fontWeight: 600, display: "block", marginBottom: 8 }}>
            Jawaban Anda:
          </Text>
          <TextArea
            rows={6}
            value={newAnswerText}
            onChange={(e) => setNewAnswerText(e.target.value)}
            placeholder="Ketik jawabanmu disini..."
            style={{ borderRadius: 8 }}
          />
        </div>
      </Modal>

      <Modal
        title={
          reviewTarget?.answer?.is_approved_by_teacher
            ? "Batalkan Persetujuan Jawaban"
            : "Setujui Jawaban Siswa"
        }
        open={Boolean(reviewTarget)}
        onCancel={() => setReviewTarget(null)}
        footer={[
          <Button
            key="cancel"
            onClick={() => setReviewTarget(null)}
            style={{ borderRadius: 8 }}
          >
            Batal
          </Button>,
          reviewTarget?.answer?.is_approved_by_teacher ? (
            <Button
              key="unapprove"
              danger
              loading={updating}
              onClick={() => void handleSubmitReview(false)}
              style={{ borderRadius: 8 }}
            >
              Batalkan Persetujuan
            </Button>
          ) : (
            <Button
              key="approve"
              type="primary"
              loading={updating}
              onClick={() => void handleSubmitReview(true)}
              style={{
                backgroundColor: "#531DAB",
                borderColor: "#531DAB",
                borderRadius: 8,
              }}
            >
              Setujui Jawaban
            </Button>
          ),
        ]}
      >
        <div style={{ marginBottom: 16 }}>
          <Text
            style={{
              fontWeight: 600,
              display: "block",
              marginBottom: 8,
              color: "#374151",
            }}
          >
            Jawaban Siswa
          </Text>
          <Paragraph
            style={{
              margin: 0,
              padding: 12,
              backgroundColor: "#F9FAFB",
              border: "1px solid #E5E7EB",
              borderRadius: 8,
              color: "#1F2937",
              fontSize: 13,
              lineHeight: 1.5,
            }}
          >
            {reviewTarget?.answer?.answer || "-"}
          </Paragraph>
        </div>
        <div>
          <Text
            style={{
              fontWeight: 600,
              display: "block",
              marginBottom: 8,
              color: "#374151",
            }}
          >
            Catatan Guru (opsional)
          </Text>
          <TextArea
            rows={4}
            value={reviewNotes}
            onChange={(e) => setReviewNotes(e.target.value)}
            placeholder="Tambahkan catatan untuk siswa..."
            style={{ borderRadius: 8 }}
          />
        </div>
      </Modal>
    </div>
  );
}
