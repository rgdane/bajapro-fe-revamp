"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { java } from "@codemirror/lang-java";
import { oneDark } from "@codemirror/theme-one-dark";
import {
  Alert,
  App,
  Button,
  Card,
  Collapse,
  Col,
  Empty,
  Input,
  Modal,
  Progress,
  Row,
  Space,
  Spin,
  Typography,
} from "antd";
import {
  ArrowLeftOutlined,
  BookOutlined,
  CheckCircleFilled,
  LeftOutlined,
  LockOutlined,
  PlayCircleFilled,
  PlayCircleOutlined,
  RightOutlined,
  SendOutlined,
  ThunderboltOutlined,
  TrophyOutlined,
} from "@ant-design/icons";
import { useAuthUser } from "@/features/auth/hooks/useAuthUser";
import { studentCourseServices } from "../services/studentCourseServices";
import { useStudentMaterial } from "../hooks/useStudentMaterial";
import type {
  CourseSubLessonTree,
  StudentProgressItem,
} from "../types/studentCourseTypes";

const CodeMirror = dynamic(() => import("@uiw/react-codemirror"), {
  ssr: false,
});

const { Title, Text, Paragraph } = Typography;
const { TextArea } = Input;

type ActiveView = "material" | "practice";

function getYouTubeEmbedUrl(url: string) {
  if (!url) return null;
  try {
    let videoId = "";
    if (url.includes("youtu.be/")) {
      videoId = url.split("youtu.be/")[1].split(/[?#]/)[0];
    } else if (url.includes("youtube.com/watch")) {
      const urlObj = new URL(url);
      videoId = urlObj.searchParams.get("v") || "";
    } else if (url.includes("youtube.com/embed/")) {
      return url;
    }
    if (videoId) return `https://www.youtube.com/embed/${videoId}`;
  } catch {
    // abaikan URL tidak valid
  }
  return url;
}

export interface StudentMaterialManagerProps {
  courseId: number;
  levelId: number;
  mode?: "student" | "teacher";
}

export default function StudentMaterialManager({
  courseId,
  levelId,
  mode = "student",
}: StudentMaterialManagerProps) {
  const isTeacherMode = mode === "teacher";
  const router = useRouter();
  const { message } = App.useApp();
  const { user } = useAuthUser();
  const { tree, progress, courseProgress, loading, error, reload } =
    useStudentMaterial(courseId, levelId, mode);

  const [activeSubLessonId, setActiveSubLessonId] = useState<number | null>(
    null,
  );
  const [activeMaterialIndex, setActiveMaterialIndex] = useState(0);
  const [activeView, setActiveView] = useState<ActiveView>("material");
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const [codeContent, setCodeContent] = useState("");
  const [essayAnswers, setEssayAnswers] = useState<Record<number, string>>({});
  const [runOutput, setRunOutput] = useState(
    "Compiler siap. Klik 'Run' untuk menjalankan kode.",
  );
  const [isRunning, setIsRunning] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  useEffect(() => {
    if (error) message.error(error);
  }, [error, message]);

  const subLessonsSequence = useMemo<CourseSubLessonTree[]>(() => {
    const seq: CourseSubLessonTree[] = [];
    for (const lesson of tree) {
      for (const sub of lesson.sublessons ?? []) seq.push(sub);
    }
    return seq;
  }, [tree]);

  // Tentukan sub lesson aktif pertama kali data termuat.
  useEffect(() => {
    if (activeSubLessonId !== null || tree.length === 0) return;

    void (async () => {
      const completed = (subId: number) =>
        progress.some(
          (p) =>
            Number(p.sub_lesson_id) === Number(subId) &&
            p.status === "completed",
        );

      const firstIncomplete = subLessonsSequence.find(
        (sub) => !completed(sub.id),
      );
      const fallback = subLessonsSequence[0];

      const chosen = firstIncomplete ?? fallback;
      if (chosen) setActiveSubLessonId(chosen.id);
    })();
  }, [activeSubLessonId, progress, subLessonsSequence, tree.length]);

  const activeSubLesson = useMemo(
    () =>
      subLessonsSequence.find(
        (sub) => Number(sub.id) === Number(activeSubLessonId),
      ) ?? null,
    [activeSubLessonId, subLessonsSequence],
  );

  const activeLesson = useMemo(
    () =>
      tree.find((lesson) =>
        (lesson.sublessons ?? []).some(
          (sub) => Number(sub.id) === Number(activeSubLessonId),
        ),
      ) ?? null,
    [activeSubLessonId, tree],
  );

  const currentMaterials = useMemo(
    () =>
      activeSubLesson?.materials
        ? [...activeSubLesson.materials].sort(
            (a, b) => Number(a.content_position) - Number(b.content_position),
          )
        : [],
    [activeSubLesson],
  );

  const hasTest =
    !!activeSubLesson?.codeQuestion ||
    (activeSubLesson?.essayQuestions?.length ?? 0) > 0;
  const totalSections = currentMaterials.length + (hasTest ? 1 : 0);
  const currentMaterial = currentMaterials[activeMaterialIndex] ?? null;
  const currentIndex = subLessonsSequence.findIndex(
    (sub) => Number(sub.id) === Number(activeSubLessonId),
  );

  // Init editor saat sub lesson berubah.
  useEffect(() => {
    void (async () => {
      setActiveMaterialIndex(0);
      setActiveView("material");
      setEssayAnswers({});
      setRunOutput("Compiler siap. Klik 'Run' untuk menjalankan kode.");
      setCodeContent(activeSubLesson?.codeQuestion?.hint ?? "");
    })();
  }, [activeSubLesson?.id, activeSubLesson?.codeQuestion?.hint]);

  const isSubLessonLocked = useCallback(
    (subLessonId: number) => {
      if (isTeacherMode) return false;
      const idx = subLessonsSequence.findIndex(
        (sub) => Number(sub.id) === Number(subLessonId),
      );
      if (idx <= 0) return false;
      const prev = subLessonsSequence[idx - 1];
      const prevProgress = progress.find(
        (p) => Number(p.sub_lesson_id) === Number(prev.id),
      );
      return !prevProgress || prevProgress.status !== "completed";
    },
    [isTeacherMode, progress, subLessonsSequence],
  );

  const completedCount = useMemo(() => {
    const isDone = (sub: CourseSubLessonTree) =>
      progress.some(
        (p) =>
          Number(p.sub_lesson_id) === Number(sub.id) && p.status === "completed",
      );
    return subLessonsSequence.filter(isDone).length;
  }, [progress, subLessonsSequence]);

  const progressPercent =
    subLessonsSequence.length > 0
      ? Math.round((completedCount / subLessonsSequence.length) * 100)
      : 0;

  const handleSelectSubLesson = (sub: CourseSubLessonTree) => {
    if (isSubLessonLocked(sub.id)) {
      message.warning(
        "Materi ini masih terkunci! Selesaikan materi sebelumnya terlebih dahulu.",
      );
      return;
    }
    setActiveSubLessonId(sub.id);
  };

  const handleRunCode = async () => {
    if (!activeSubLesson?.codeQuestion) return;
    if (!codeContent.trim()) {
      message.warning("Silakan tulis kode sebelum melakukan Run!");
      return;
    }

    setIsRunning(true);
    setRunOutput("Mengompilasi kode...\nMenjalankan test...\n");
    try {
      const res = await studentCourseServices.runCode(
        activeSubLesson.codeQuestion.id,
        codeContent,
        user?.email ?? "",
      );
      const result = res.data.result;
      setRunOutput(
        [
          "[Java Compiler]",
          result.output || "(tanpa output)",
          "",
          "[Test Output]",
          result.message || "(tidak ada test)",
          "",
          `[Points] Score: ${result.point}`,
        ].join("\n"),
      );
      if (result.passed) {
        message.success("Kode berhasil dijalankan tanpa error!");
      } else {
        message.warning("Periksa kembali kode dan output test.");
      }
    } catch (err) {
      setRunOutput(
        err instanceof Error ? err.message : "Gagal menghubungi compiler",
      );
      message.error("Gagal menghubungi server compiler.");
    } finally {
      setIsRunning(false);
    }
  };

  const handleSubmitTest = async () => {
    if (!activeSubLesson) return;
    if (activeSubLesson.codeQuestion && !codeContent.trim()) {
      message.warning("Silakan isi Code Editor terlebih dahulu!");
      return;
    }

    const essays = activeSubLesson.essayQuestions ?? [];
    const missingEssay = essays.some((eq) => !essayAnswers[eq.id]?.trim());
    if (missingEssay) {
      message.warning("Harap jawab semua pertanyaan essay yang tersedia!");
      return;
    }

    setIsSubmitting(true);
    try {
      if (activeSubLesson.codeQuestion) {
        await studentCourseServices.submitTest(activeSubLesson.codeQuestion.id, {
          code_question_id: activeSubLesson.codeQuestion.id,
          sub_lesson_id: activeSubLesson.id,
          course_id: courseId,
          level_id: levelId,
          score: Number(activeSubLesson.codeQuestion.score) || 30,
          code_explain: codeContent,
          answer: essays.map((eq) => essayAnswers[eq.id] ?? ""),
          essay_question_id: essays.map((eq) => Number(eq.id)),
        });
      } else {
        await studentCourseServices.completeProgress(activeSubLesson.id);
      }

      setShowSuccessModal(true);
      await reload();
    } catch (err) {
      message.error(
        err instanceof Error ? err.message : "Gagal melakukan submit materi.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleNextSection = () => {
    if (activeView === "material") {
      if (activeMaterialIndex < currentMaterials.length - 1) {
        setActiveMaterialIndex(activeMaterialIndex + 1);
        window.scrollTo(0, 0);
      } else if (hasTest) {
        setActiveView("practice");
        window.scrollTo(0, 0);
      } else if (currentIndex < subLessonsSequence.length - 1) {
        handleSelectSubLesson(subLessonsSequence[currentIndex + 1]);
        window.scrollTo(0, 0);
      } else {
        message.success(
          "Selamat! Kamu telah menyelesaikan seluruh materi di level ini.",
        );
      }
    } else {
      message.info("Silakan klik 'Submit Test' untuk menyelesaikan bab ini!");
    }
  };

  const handlePrevSection = () => {
    if (activeView === "practice") {
      setActiveView("material");
      setActiveMaterialIndex(Math.max(currentMaterials.length - 1, 0));
      window.scrollTo(0, 0);
    } else if (activeMaterialIndex > 0) {
      setActiveMaterialIndex(activeMaterialIndex - 1);
      window.scrollTo(0, 0);
    } else if (currentIndex > 0) {
      handleSelectSubLesson(subLessonsSequence[currentIndex - 1]);
      window.scrollTo(0, 0);
    }
  };

  const handleNextFromModal = () => {
    setShowSuccessModal(false);
    const next = subLessonsSequence[currentIndex + 1];
    if (next) {
      setActiveSubLessonId(next.id);
    } else {
      message.success(
        "Luar biasa! Kamu telah menyelesaikan semua materi level ini.",
      );
      router.push(`/student/level/${courseId}`);
    }
  };

  if (loading) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "80vh",
        }}
      >
        <Spin size="large" />
      </div>
    );
  }

  const renderStepIndicator = () => {
    let currentStep = 0;
    if (activeView === "practice") currentStep = 2;
    else if (currentMaterial) currentStep = currentMaterial.url_video ? 0 : 1;

    const steps = [
      { label: "Video Tutorial" },
      { label: "Reading Material" },
      { label: "Practice Quiz" },
    ];

    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 16,
          marginBottom: 32,
          width: "100%",
        }}
      >
        {steps.map((step, idx) => {
          const isCompleted = idx < currentStep;
          const isActive = idx === currentStep;
          return (
            <React.Fragment key={step.label}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                {isCompleted ? (
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      width: 24,
                      height: 24,
                      borderRadius: "50%",
                      backgroundColor: "#10b981",
                      color: "#fff",
                    }}
                  >
                    <CheckCircleFilled style={{ color: "#fff", fontSize: 14 }} />
                  </div>
                ) : (
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      width: 24,
                      height: 24,
                      borderRadius: "50%",
                      border: `2px solid ${isActive ? "#531DAB" : "#cbd5e1"}`,
                      color: isActive ? "#531DAB" : "#94a3b8",
                      fontWeight: "bold",
                      fontSize: 12,
                    }}
                  >
                    {idx + 1}
                  </div>
                )}
                <Text
                  style={{
                    fontWeight: isActive ? 700 : 500,
                    color: isActive
                      ? "#531DAB"
                      : isCompleted
                        ? "#10b981"
                        : "#94a3b8",
                    fontSize: 13,
                  }}
                >
                  {step.label}
                </Text>
              </div>
              {idx < steps.length - 1 && (
                <div
                  style={{
                    flex: "0 1 80px",
                    height: 2,
                    backgroundColor: idx < currentStep ? "#10b981" : "#e2e8f0",
                  }}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>
    );
  };

  return (
    <div
      style={{
        display: "flex",
        width: "100%",
        height: isTeacherMode ? "100%" : undefined,
        minHeight: isTeacherMode ? 0 : "calc(100vh - 72px)",
        overflow: isTeacherMode ? "hidden" : undefined,
        position: "relative",
        backgroundColor: "#f8fafc",
      }}
    >
      {!sidebarOpen && (
        <div
          style={{
            position: isTeacherMode ? "absolute" : "sticky",
            top: 16,
            left: isTeacherMode ? 16 : undefined,
            alignSelf: "flex-start",
            width: 0,
            height: 0,
            zIndex: 1000,
          }}
        >
          <Button
            type="primary"
            shape="circle"
            icon={<RightOutlined />}
            onClick={() => setSidebarOpen(true)}
            style={{
              marginLeft: isTeacherMode ? 0 : 16,
              backgroundColor: "#F59E0B",
              borderColor: "#F59E0B",
            }}
          />
        </div>
      )}

      {activeView !== "practice" && sidebarOpen && (
        <div
          style={{
            width: 320,
            minWidth: 320,
            borderRight: "1px solid #e2e8f0",
            backgroundColor: "#ffffff",
            position: isTeacherMode ? "relative" : "sticky",
            top: isTeacherMode ? undefined : 72,
            height: isTeacherMode ? "100%" : "calc(100vh - 72px)",
            display: "flex",
            flexDirection: "column",
            zIndex: 900,
          }}
        >
          <div
            style={{
              padding: 24,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              borderBottom: "1px solid #f1f5f9",
            }}
          >
            <div>
              <Text
                style={{
                  fontSize: 12,
                  color: "#94a3b8",
                  fontWeight: 600,
                  display: "block",
                }}
              >
                Course
              </Text>
              <Title level={3} style={{ margin: 0, fontWeight: 800 }}>
                {activeLesson?.title || "Java"}
              </Title>
            </div>
            <Button
              type="primary"
              shape="circle"
              icon={<LeftOutlined />}
              onClick={() => setSidebarOpen(false)}
              style={{ backgroundColor: "#F59E0B", borderColor: "#F59E0B" }}
            />
          </div>

          <div
            style={{
              flex: 1,
              overflowY: "auto",
              padding: 24,
              display: "flex",
              flexDirection: "column",
              gap: 24,
              minHeight: 0,
            }}
          >
            {isTeacherMode ? (
              <Alert
                type="info"
                showIcon
                title="Mode Guru — kunci jawaban ditampilkan"
                style={{ borderRadius: 12 }}
              />
            ) : (
              <Card
                variant="borderless"
                style={{
                  borderRadius: 20,
                  background:
                    "linear-gradient(135deg, #FA8B7C 0%, #FF6B8B 100%)",
                }}
                styles={{ body: { padding: 20 } }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    marginBottom: 12,
                  }}
                >
                  <ThunderboltOutlined style={{ color: "#fff" }} />
                  <Text style={{ fontWeight: 800, color: "#fff", fontSize: 14 }}>
                    Progress Kamu
                  </Text>
                </div>
                <Progress
                  percent={progressPercent}
                  strokeColor="#ffffff"
                  trailColor="rgba(255,255,255,0.3)"
                  format={(p) => (
                    <span style={{ color: "#fff", fontWeight: 800 }}>{p}%</span>
                  )}
                />
                <div style={{ display: "flex", gap: 8 }}>
                  <div
                    style={{
                      flex: 1,
                      background: "rgba(255,255,255,0.2)",
                      borderRadius: 12,
                      padding: 8,
                      textAlign: "center",
                    }}
                  >
                    <Text
                      style={{ fontSize: 9, color: "#fff", display: "block" }}
                    >
                      BADGE
                    </Text>
                    <Space size={4} style={{ color: "#fff" }}>
                      <TrophyOutlined style={{ color: "#FFE58F" }} />
                      <Text
                        style={{ fontWeight: 800, color: "#fff", fontSize: 12 }}
                      >
                        {courseProgress?.badge?.name || "Pemula"}
                      </Text>
                    </Space>
                  </div>
                  <div
                    style={{
                      flex: 1,
                      background: "rgba(255,255,255,0.2)",
                      borderRadius: 12,
                      padding: 8,
                      textAlign: "center",
                    }}
                  >
                    <Text
                      style={{ fontSize: 9, color: "#fff", display: "block" }}
                    >
                      TOTAL SKOR
                    </Text>
                    <Text
                      style={{ fontWeight: 800, color: "#fff", fontSize: 12 }}
                    >
                      {courseProgress?.total_score ?? 0}
                    </Text>
                  </div>
                </div>
              </Card>
            )}

            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  borderBottom: "1px solid #f1f5f9",
                  paddingBottom: 12,
                }}
              >
                <BookOutlined style={{ color: "#531DAB" }} />
                <Title level={5} style={{ margin: 0, fontWeight: 800 }}>
                  Daftar Materi
                </Title>
              </div>

              <Collapse
                ghost
                defaultActiveKey={tree.map((lesson) => String(lesson.id))}
                expandIconPlacement="end"
                items={tree.map((lesson) => {
                  const subs = lesson.sublessons ?? [];
                  const done = subs.filter((sub) =>
                    progress.some(
                      (p: StudentProgressItem) =>
                        Number(p.sub_lesson_id) === Number(sub.id) &&
                        p.status === "completed",
                    ),
                  ).length;
                  return {
                    key: String(lesson.id),
                    label: (
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          width: "100%",
                        }}
                      >
                        <Text
                          style={{
                            fontWeight: 700,
                            color: "#334155",
                            fontSize: 13,
                          }}
                        >
                          {lesson.title}
                        </Text>
                        {!isTeacherMode &&
                          (done === subs.length ? (
                            <CheckCircleFilled style={{ color: "#52c41a" }} />
                          ) : (
                            <Text
                              style={{ color: "#94a3b8", fontSize: 10 }}
                            >
                              {done}/{subs.length}
                            </Text>
                          ))}
                      </div>
                    ),
                    children: (
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          gap: 6,
                        }}
                      >
                        {subs.map((sub) => {
                          const isCompleted = progress.some(
                            (p) =>
                              Number(p.sub_lesson_id) === Number(sub.id) &&
                              p.status === "completed",
                          );
                          const isActive =
                            Number(sub.id) === Number(activeSubLessonId);
                          const isLocked = isSubLessonLocked(sub.id);
                          return (
                            <div
                              key={sub.id}
                              onClick={() =>
                                !isLocked && handleSelectSubLesson(sub)
                              }
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: 8,
                                padding: "10px 12px",
                                borderRadius: 10,
                                cursor: isLocked ? "not-allowed" : "pointer",
                                background: isActive ? "#f5f3ff" : "#fff",
                                border: isActive
                                  ? "1px solid #c084fc"
                                  : "1px solid transparent",
                                opacity: isLocked ? 0.6 : 1,
                              }}
                            >
                              {isCompleted ? (
                                <CheckCircleFilled
                                  style={{ color: "#52c41a" }}
                                />
                              ) : isLocked ? (
                                <LockOutlined style={{ color: "#94a3b8" }} />
                              ) : (
                                <div
                                  style={{
                                    width: 14,
                                    height: 14,
                                    borderRadius: "50%",
                                    border: `2px solid ${
                                      isActive ? "#531DAB" : "#cbd5e1"
                                    }`,
                                  }}
                                />
                              )}
                              <Text
                                style={{
                                  fontSize: 12,
                                  fontWeight: isActive ? 700 : 500,
                                  color: isActive
                                    ? "#531DAB"
                                    : isLocked
                                      ? "#94a3b8"
                                      : "#475569",
                                }}
                              >
                                {sub.title}
                              </Text>
                            </div>
                          );
                        })}
                      </div>
                    ),
                  };
                })}
              />
            </div>
          </div>

          <div
            style={{
              padding: "16px 24px",
              borderTop: "1px solid #f1f5f9",
              backgroundColor: "#fff",
            }}
          >
            <Button
              icon={<ArrowLeftOutlined />}
              onClick={() =>
                router.push(
                  isTeacherMode
                    ? `/teacher/materi/${courseId}`
                    : `/student/level/${courseId}`,
                )
              }
              style={{ width: "100%", height: 42, borderRadius: 10 }}
            >
              Kembali ke Level
            </Button>
          </div>
        </div>
      )}

      <div
        style={{
          flex: 1,
          minWidth: 0,
          height: isTeacherMode ? "100%" : undefined,
          overflowY: isTeacherMode ? "auto" : undefined,
          padding: "32px 40px",
          display: "flex",
          flexDirection: "column",
          gap: 24,
          paddingBottom: 140,
          overflowX: "hidden",
        }}
      >
        {activeSubLesson && renderStepIndicator()}

        {activeView === "material" && currentMaterial && (
          <Card
            variant="borderless"
            style={{ borderRadius: 20, border: "1px solid #f1f5f9" }}
            styles={{ body: { padding: 32 } }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                marginBottom: 24,
                borderBottom: "1px solid #f1f5f9",
                paddingBottom: 16,
              }}
            >
              <div
                style={{
                  background: "linear-gradient(135deg,#f3e8ff,#e9d5ff)",
                  width: 40,
                  height: 40,
                  borderRadius: 12,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#531DAB",
                }}
              >
                {currentMaterial.url_video ? (
                  <PlayCircleOutlined />
                ) : (
                  <BookOutlined />
                )}
              </div>
              <div>
                <Text
                  style={{
                    color: "#94a3b8",
                    fontSize: 11,
                    fontWeight: 600,
                  }}
                >
                  Section {activeMaterialIndex + 1} dari {totalSections}
                </Text>
                <Title level={4} style={{ margin: 0, fontWeight: 800 }}>
                  {currentMaterial.title || "Materi Pembelajaran"}
                </Title>
              </div>
            </div>

            {currentMaterial.url_video && (
              <div
                style={{
                  position: "relative",
                  width: "100%",
                  maxWidth: 800,
                  aspectRatio: "16/9",
                  margin: "0 auto 28px",
                  borderRadius: 16,
                  overflow: "hidden",
                  backgroundColor: "#000",
                }}
              >
                <iframe
                  src={getYouTubeEmbedUrl(currentMaterial.url_video) || ""}
                  title="Video Pembelajaran"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  style={{
                    position: "absolute",
                    inset: 0,
                    width: "100%",
                    height: "100%",
                    border: 0,
                  }}
                />
              </div>
            )}

            {currentMaterial.materials && (
              <div
                className="material-content-body"
                style={{
                  fontSize: 15,
                  lineHeight: 1.8,
                  color: "#475569",
                  minWidth: 0,
                  maxWidth: "100%",
                  overflowX: "auto",
                  overflowWrap: "anywhere",
                }}
                dangerouslySetInnerHTML={{
                  __html: currentMaterial.materials,
                }}
              />
            )}
          </Card>
        )}

        {activeView === "material" && !currentMaterial && activeSubLesson && (
          <Card
            variant="borderless"
            style={{ borderRadius: 20, border: "1px solid #f1f5f9" }}
            styles={{ body: { padding: 48, textAlign: "center" } }}
          >
            <Empty description="Tidak ada konten untuk materi ini" />
          </Card>
        )}

        {activeView === "practice" && activeSubLesson && (
          <>
            <div
              style={{
                backgroundColor: "#531DAB",
                borderRadius: 16,
                padding: "20px 24px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 24,
              }}
            >
              <div>
                <Text
                  style={{
                    color: "rgba(255,255,255,0.8)",
                    fontSize: 14,
                    display: "block",
                    marginBottom: 4,
                  }}
                >
                  Course : {activeLesson?.title || "Java"}
                </Text>
                <Title level={3} style={{ color: "#fff", margin: 0 }}>
                  {activeSubLesson.title}
                </Title>
              </div>
              <Button
                type="text"
                icon={<ArrowLeftOutlined />}
                onClick={() => setActiveView("material")}
                style={{
                  color: "#fff",
                  backgroundColor: "rgba(255,255,255,0.1)",
                }}
              >
                Kembali
              </Button>
            </div>

            <Row gutter={[24, 24]}>
              <Col
                xs={24}
                md={
                  isTeacherMode
                    ? 24
                    : activeSubLesson.codeQuestion
                      ? 11
                      : 16
                }
                style={{ display: "flex", flexDirection: "column", gap: 20 }}
              >
                {activeSubLesson.codeQuestion && (
                  <Card
                    variant="borderless"
                    style={{
                      borderRadius: 20,
                      border: "1px solid #ede9fe",
                    }}
                    styles={{ body: { padding: 24 } }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                        marginBottom: 16,
                        borderBottom: "1px solid #eef2f6",
                        paddingBottom: 12,
                      }}
                    >
                      <ThunderboltOutlined style={{ color: "#531DAB" }} />
                      <Title level={4} style={{ margin: 0 }}>
                        Exploring - Studi Kasus
                      </Title>
                    </div>
                    <div
                      style={{ fontSize: 14, lineHeight: 1.7, color: "#475569" }}
                      dangerouslySetInnerHTML={{
                        __html:
                          activeSubLesson.codeQuestion.code_question ||
                          "<p>Tidak ada studi kasus.</p>",
                      }}
                    />
                  </Card>
                )}

                {isTeacherMode ? (
                  <Card
                    variant="borderless"
                    style={{ borderRadius: 20, border: "1px solid #f1f5f9" }}
                    styles={{ body: { padding: 24 } }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                        marginBottom: 20,
                        borderBottom: "1px solid #f1f5f9",
                        paddingBottom: 12,
                      }}
                    >
                      <BookOutlined style={{ color: "#059669" }} />
                      <Title level={4} style={{ margin: 0 }}>
                        Kunci Jawaban
                      </Title>
                    </div>

                    <Collapse
                      defaultActiveKey={["coding", "essay"]}
                      items={[
                        ...(activeSubLesson.codeQuestion
                          ? [
                              {
                                key: "coding",
                                label: "Kunci Jawaban Coding",
                                children: activeSubLesson.codeQuestion.solution_code?.trim() ? (
                                  <pre
                                    style={{
                                      margin: 0,
                                      padding: 16,
                                      borderRadius: 12,
                                      backgroundColor: "#0f172a",
                                      color: "#e2e8f0",
                                      fontFamily: "Consolas, monospace",
                                      fontSize: 13,
                                      whiteSpace: "pre-wrap",
                                      overflowX: "auto",
                                    }}
                                  >
                                    {activeSubLesson.codeQuestion.solution_code}
                                  </pre>
                                ) : (
                                  <Paragraph
                                    type="secondary"
                                    style={{ margin: 0, fontSize: 13 }}
                                  >
                                    Belum ada solusi referensi.
                                  </Paragraph>
                                ),
                              },
                            ]
                          : []),
                        {
                          key: "essay",
                          label: "Kunci Jawaban Essay",
                          children:
                            (activeSubLesson.essayQuestions?.length ?? 0) > 0 ? (
                              activeSubLesson.essayQuestions.map((eq, index) => {
                                const answers = [
                                  eq.answer,
                                  eq.answer_2,
                                  eq.answer_3,
                                  eq.answer_4,
                                ].filter((answer) => answer && answer.trim());
                                return (
                                  <div key={eq.id} style={{ marginBottom: 20 }}>
                                    <Text
                                      style={{
                                        display: "block",
                                        fontSize: 13,
                                        color: "#334155",
                                        fontWeight: 700,
                                        marginBottom: 8,
                                      }}
                                    >
                                      {index + 1}.{" "}
                                      <span
                                        dangerouslySetInnerHTML={{
                                          __html: eq.essay_question,
                                        }}
                                      />
                                    </Text>
                                    {answers.length > 0 ? (
                                      <ul
                                        style={{
                                          margin: 0,
                                          paddingLeft: 20,
                                          color: "#475569",
                                          fontSize: 13,
                                          lineHeight: 1.7,
                                        }}
                                      >
                                        {answers.map((answer, answerIndex) => (
                                          <li key={answerIndex}>{answer}</li>
                                        ))}
                                      </ul>
                                    ) : (
                                      <Paragraph
                                        type="secondary"
                                        style={{ margin: 0, fontSize: 13 }}
                                      >
                                        Belum ada kunci jawaban.
                                      </Paragraph>
                                    )}
                                  </div>
                                );
                              })
                            ) : (
                              <Paragraph
                                type="secondary"
                                style={{ margin: 0, fontSize: 13 }}
                              >
                                Tidak ada pertanyaan essay untuk materi ini.
                              </Paragraph>
                            ),
                        },
                      ]}
                    />
                  </Card>
                ) : (
                  <Card
                    variant="borderless"
                    style={{ borderRadius: 20, border: "1px solid #f1f5f9" }}
                    styles={{ body: { padding: 24 } }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                        marginBottom: 20,
                        borderBottom: "1px solid #f1f5f9",
                        paddingBottom: 12,
                      }}
                    >
                      <BookOutlined style={{ color: "#059669" }} />
                      <Title level={4} style={{ margin: 0 }}>
                        Explaining
                      </Title>
                    </div>

                    {(activeSubLesson.essayQuestions?.length ?? 0) > 0 ? (
                      activeSubLesson.essayQuestions.map((eq, index) => (
                        <div key={eq.id} style={{ marginBottom: 20 }}>
                          <Text
                            style={{
                              display: "block",
                              fontSize: 13,
                              color: "#334155",
                              fontWeight: 700,
                              marginBottom: 8,
                            }}
                          >
                            {index + 1}.{" "}
                            <span
                              dangerouslySetInnerHTML={{
                                __html: eq.essay_question,
                              }}
                            />
                          </Text>
                          <TextArea
                            rows={3}
                            placeholder="Tulis jawabanmu di sini"
                            value={essayAnswers[eq.id] ?? ""}
                            onChange={(e) =>
                              setEssayAnswers((prev) => ({
                                ...prev,
                                [eq.id]: e.target.value,
                              }))
                            }
                            style={{ borderRadius: 10, fontSize: 13 }}
                          />
                        </div>
                      ))
                    ) : (
                      <Paragraph type="secondary" style={{ fontSize: 13 }}>
                        Tidak ada pertanyaan essay untuk materi ini.
                      </Paragraph>
                    )}
                  </Card>
                )}
              </Col>

              {!isTeacherMode && activeSubLesson.codeQuestion && (
                <Col
                  xs={24}
                  md={13}
                  style={{ position: "sticky", top: 24, alignSelf: "flex-start" }}
                >
                  <Card
                    variant="borderless"
                    style={{
                      borderRadius: 20,
                      backgroundColor: "#1e293b",
                      marginBottom: 20,
                    }}
                    styles={{ body: { padding: 20 } }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginBottom: 16,
                      }}
                    >
                      <Text style={{ color: "#fff", fontWeight: 700 }}>
                        Code Editor
                      </Text>
                      <Button
                        type="primary"
                        icon={<PlayCircleFilled />}
                        loading={isRunning}
                        onClick={() => void handleRunCode()}
                        style={{
                          backgroundColor: "#FAAD14",
                          borderColor: "#FAAD14",
                          color: "#1e293b",
                          fontWeight: 700,
                          borderRadius: 9999,
                        }}
                      >
                        Run
                      </Button>
                    </div>

                    <div
                      style={{
                        borderRadius: 12,
                        overflow: "hidden",
                        border: "1px solid #334155",
                      }}
                    >
                      <CodeMirror
                        value={codeContent}
                        height="360px"
                        theme={oneDark}
                        extensions={[java()]}
                        onChange={(val) => setCodeContent(val)}
                      />
                    </div>
                  </Card>

                  <Card
                    variant="borderless"
                    style={{ borderRadius: 16, backgroundColor: "#0f172a" }}
                    styles={{ body: { padding: 16 } }}
                  >
                    <Text
                      style={{
                        color: "#94a3b8",
                        display: "block",
                        marginBottom: 8,
                        fontSize: 12,
                        fontWeight: 700,
                        textTransform: "uppercase",
                      }}
                    >
                      Run Output
                    </Text>
                    <pre
                      style={{
                        margin: 0,
                        color:
                          runOutput.includes("Gagal") ||
                          runOutput.includes("failed")
                            ? "#ef4444"
                            : "#10b981",
                        fontFamily: "Consolas, monospace",
                        fontSize: 13,
                        whiteSpace: "pre-wrap",
                        height: 140,
                        overflowY: "auto",
                      }}
                    >
                      {runOutput}
                    </pre>
                  </Card>
                </Col>
              )}
            </Row>

            {!isTeacherMode && (
              <div
                style={{
                  display: "flex",
                  justifyContent: "center",
                  marginTop: 32,
                  width: "100%",
                }}
              >
                <Button
                  type="primary"
                  loading={isSubmitting}
                  onClick={() => void handleSubmitTest()}
                  icon={<SendOutlined />}
                  size="large"
                  style={{
                    background: "#0F766E",
                    border: "none",
                    borderRadius: 9999,
                    fontWeight: 800,
                    fontSize: 16,
                    height: 56,
                    paddingInline: 48,
                  }}
                >
                  SUBMIT TEST
                </Button>
              </div>
            )}
          </>
        )}

        {activeView === "material" && (
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              marginTop: 32,
              width: "100%",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                background: "#fff",
                borderRadius: 9999,
                boxShadow: "0 10px 30px rgba(0,0,0,0.06)",
                border: "1px solid #E5E7EB",
                padding: "8px 16px",
                gap: 16,
              }}
            >
              <Button
                type="text"
                onClick={handlePrevSection}
                icon={<LeftOutlined />}
                disabled={currentIndex === 0 && activeMaterialIndex === 0}
                style={{ fontWeight: 700, color: "#4B5563" }}
              >
                Prev
              </Button>
              <div style={{ width: 1, height: 20, backgroundColor: "#E5E7EB" }} />
              {activeMaterialIndex === currentMaterials.length - 1 && hasTest ? (
                <Button
                  type="primary"
                  onClick={handleNextSection}
                  style={{
                    background: "linear-gradient(135deg,#0D9488,#0F766E)",
                    border: "none",
                    borderRadius: 9999,
                    fontWeight: 700,
                  }}
                >
                  Saatnya Test
                </Button>
              ) : (
                <Button
                  type="primary"
                  onClick={handleNextSection}
                  style={{
                    background: "linear-gradient(135deg,#531DAB,#7C3AED)",
                    border: "none",
                    borderRadius: 9999,
                    fontWeight: 700,
                  }}
                >
                  Next <RightOutlined />
                </Button>
              )}
            </div>
          </div>
        )}
      </div>

      <Modal
        open={showSuccessModal}
        footer={null}
        closable={false}
        centered
        width={480}
      >
        <div style={{ textAlign: "center", padding: "16px 8px" }}>
          <TrophyOutlined style={{ fontSize: 72, color: "#F59E0B" }} />
          <Title level={2} style={{ margin: "16px 0 8px", fontWeight: 800 }}>
            Luar Biasa!
          </Title>
          <Paragraph style={{ color: "#64748b", fontSize: 15 }}>
            Kamu berhasil menyelesaikan materi{" "}
            <span style={{ fontWeight: 700, color: "#531DAB" }}>
              {activeSubLesson?.title}
            </span>
            !
          </Paragraph>
          <Space orientation="vertical" style={{ width: "100%" }}>
            <Button
              type="primary"
              block
              size="large"
              onClick={handleNextFromModal}
              style={{
                background: "linear-gradient(135deg,#FF9900,#FF5E00)",
                border: "none",
                borderRadius: 12,
                fontWeight: 700,
                height: 48,
              }}
            >
              Materi Selanjutnya <RightOutlined />
            </Button>
            <Button
              type="text"
              block
              onClick={() => router.push("/student/course")}
              style={{ color: "#64748b", fontWeight: 600 }}
            >
              Kembali ke Daftar Course
            </Button>
          </Space>
        </div>
      </Modal>
    </div>
  );
}