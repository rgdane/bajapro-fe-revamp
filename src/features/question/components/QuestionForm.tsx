"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  App,
  Card,
  Col,
  Form,
  Input,
  InputNumber,
  Row,
  Select,
  Space,
  Spin,
} from "antd";
import { ArrowLeftOutlined, SaveOutlined } from "@ant-design/icons";
import { Button } from "@/components/ui/Button";
import { RichTextEditor } from "@/components/ui/RichTextEditor";
import { useAuthUser } from "@/features/auth/hooks/useAuthUser";
import { courseServices } from "@/features/course/services/courseServices";
import type {
  Course,
  Lesson,
  SubLesson,
} from "@/features/course/types/courseTypes";
import { questionServices } from "../services/questionServices";
import { useQuestion } from "../hooks/useQuestion";
import type {
  EssayFormValue,
  QuestionFormValues,
} from "../types/questionTypes";

function newEssays(): EssayFormValue[] {
  return [
    { essay_question: "", answer: "", answer_2: "", answer_3: "", answer_4: "" },
    { essay_question: "", answer: "", answer_2: "", answer_3: "", answer_4: "" },
    { essay_question: "", answer: "", answer_2: "", answer_3: "", answer_4: "" },
  ];
}

export interface QuestionFormProps {
  questionId?: number;
  initialSubLessonId?: number;
}

export default function QuestionForm({
  questionId,
  initialSubLessonId,
}: QuestionFormProps) {
  const router = useRouter();
  const { message } = App.useApp();
  const { isTeacher } = useAuthUser();
  const readOnly = isTeacher;
  const { saveQuestion } = useQuestion();

  const [form] = Form.useForm<QuestionFormValues>();
  const [courses, setCourses] = useState<Course[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [subLessons, setSubLessons] = useState<SubLesson[]>([]);
  const [courseId, setCourseId] = useState<number | undefined>();
  const [lessonId, setLessonId] = useState<number | undefined>();
  const [loadingDetail, setLoadingDetail] = useState(!!questionId);
  const [submitting, setSubmitting] = useState(false);

  const isEdit = !!questionId;

  useEffect(() => {
    void (async () => {
      try {
        const res = await courseServices.getCourses();
        setCourses(res.data ?? []);
      } catch (err) {
        message.error(
          err instanceof Error ? err.message : "Gagal memuat course",
        );
      }
    })();
  }, [message]);

  const applySubLesson = useCallback(
    async (subLessonId: number) => {
      const subRes = await courseServices.getSubLessonById(subLessonId);
      const sub = subRes.data;
      const lessonRes = await courseServices.getLessonById(sub.lesson_id);
      const lesson = lessonRes.data;
      const [lessonsRes, subsRes] = await Promise.all([
        courseServices.getLessons(lesson.course_id),
        courseServices.getSubLessons(lesson.id),
      ]);
      setLessons(lessonsRes.data ?? []);
      setSubLessons(subsRes.data ?? []);
      setCourseId(lesson.course_id);
      setLessonId(lesson.id);
      form.setFieldsValue({ sub_lesson_id: subLessonId });
    },
    [form],
  );

  useEffect(() => {
    if (!questionId && !initialSubLessonId) return;

    void (async () => {
      try {
        if (questionId) {
          const detailRes = await questionServices.getById(questionId);
          const detail = detailRes.data;
          await applySubLesson(detail.sub_lesson_id);

          const essaysRes = await questionServices.getEssays(questionId);
          form.setFieldsValue({
            sub_lesson_id: detail.sub_lesson_id,
            code_question: detail.code_question,
            image: detail.image,
            score: detail.score,
            hint: detail.hint,
            solution_code: detail.solution_code ?? "",
            essays: (essaysRes.data ?? []).map((essay) => ({
              id: essay.id,
              essay_question: essay.essay_question,
              answer: essay.answer,
              answer_2: essay.answer_2,
              answer_3: essay.answer_3,
              answer_4: essay.answer_4,
            })),
          });
        } else if (initialSubLessonId) {
          await applySubLesson(initialSubLessonId);
        }
      } catch (err) {
        message.error(
          err instanceof Error ? err.message : "Gagal memuat detail soal",
        );
      } finally {
        setLoadingDetail(false);
      }
    })();
  }, [applySubLesson, form, initialSubLessonId, message, questionId]);

  const handleCourseChange = useCallback(
    async (value: number | undefined) => {
      setCourseId(value);
      setLessonId(undefined);
      setLessons([]);
      setSubLessons([]);
      form.setFieldsValue({ sub_lesson_id: undefined });
      if (!value) return;
      try {
        const res = await courseServices.getLessons(value);
        setLessons(res.data ?? []);
      } catch (err) {
        message.error(
          err instanceof Error ? err.message : "Gagal memuat lesson",
        );
      }
    },
    [form, message],
  );

  const handleLessonChange = useCallback(
    async (value: number | undefined) => {
      setLessonId(value);
      setSubLessons([]);
      form.setFieldsValue({ sub_lesson_id: undefined });
      if (!value) return;
      try {
        const res = await courseServices.getSubLessons(value);
        setSubLessons(res.data ?? []);
      } catch (err) {
        message.error(
          err instanceof Error ? err.message : "Gagal memuat sub lesson",
        );
      }
    },
    [form, message],
  );

  const handleSubmit = useCallback(
    async (values: QuestionFormValues) => {
      setSubmitting(true);
      try {
        await saveQuestion(values, questionId);
        message.success(
          isEdit ? "Soal berhasil diperbarui" : "Soal berhasil dibuat",
        );
        router.push("/manage-material/question");
      } catch (err) {
        message.error(
          err instanceof Error ? err.message : "Gagal menyimpan soal",
        );
      } finally {
        setSubmitting(false);
      }
    },
    [isEdit, message, questionId, router, saveQuestion],
  );

  const initialValues = useMemo(
    () => (isEdit ? undefined : { score: 30, essays: newEssays() }),
    [isEdit],
  );

  const courseOptions = useMemo(
    () => courses.map((c) => ({ label: c.course_name, value: c.id })),
    [courses],
  );
  const lessonOptions = useMemo(
    () => lessons.map((l) => ({ label: l.title, value: l.id })),
    [lessons],
  );
  const subLessonOptions = useMemo(
    () => subLessons.map((s) => ({ label: s.title, value: s.id })),
    [subLessons],
  );

  return (
    <div style={{ padding: 24 }}>
      <Spin spinning={loadingDetail}>
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={initialValues}
          disabled={readOnly}
        >
          <Card
            style={{
              borderRadius: 12,
              padding: 12,
              border: "1px solid #f0f0f0",
              marginBottom: 16,
            }}
          >
            <Row justify="space-between" align="middle" gutter={16}>
              <Col>
                <h2 style={{ margin: 0, color: "#262626" }}>
                  {readOnly ? "Detail Soal" : isEdit ? "Edit Soal" : "Tambah Soal"}
                </h2>
              </Col>
              <Col>
                <Space>
                  <Button
                    icon={<ArrowLeftOutlined />}
                    onClick={() => router.push("/manage-material/question")}
                  >
                    Kembali
                  </Button>
                  {!readOnly && (
                    <Button
                      type="primary"
                      htmlType="submit"
                      icon={<SaveOutlined />}
                      loading={submitting}
                      style={{ backgroundColor: "#531DAB" }}
                    >
                      Simpan
                    </Button>
                  )}
                </Space>
              </Col>
            </Row>
          </Card>

          <Card
            title="Pengaturan Soal"
            style={{ borderRadius: 12, border: "none", marginBottom: 16 }}
          >
            <Row gutter={16}>
              <Col xs={24} md={8}>
                <div style={{ marginBottom: 24 }}>
                  <div style={{ marginBottom: 8 }}>Course</div>
                  <Select
                    style={{ width: "100%" }}
                    placeholder="Pilih Course"
                    value={courseId}
                    disabled={readOnly}
                    options={courseOptions}
                    onChange={(val) => void handleCourseChange(val)}
                    showSearch
                    optionFilterProp="label"
                  />
                </div>
              </Col>
              <Col xs={24} md={8}>
                <div style={{ marginBottom: 24 }}>
                  <div style={{ marginBottom: 8 }}>Lesson</div>
                  <Select
                    style={{ width: "100%" }}
                    placeholder="Pilih Lesson"
                    value={lessonId}
                    disabled={readOnly || !courseId}
                    options={lessonOptions}
                    onChange={(val) => void handleLessonChange(val)}
                    showSearch
                    optionFilterProp="label"
                  />
                </div>
              </Col>
              <Col xs={24} md={8}>
                <Form.Item
                  label="Sub Lesson"
                  name="sub_lesson_id"
                  rules={[{ required: true, message: "Wajib diisi" }]}
                >
                  <Select
                    placeholder="Pilih Sub Lesson"
                    disabled={readOnly || !lessonId}
                    options={subLessonOptions}
                    showSearch
                    optionFilterProp="label"
                  />
                </Form.Item>
              </Col>
            </Row>
          </Card>

          <Card
            title="Code Question"
            style={{ borderRadius: 12, border: "none", marginBottom: 16 }}
          >
            <Form.Item
              label="Soal Utama (Code Question)"
              name="code_question"
              rules={[{ required: true, message: "Soal wajib diisi" }]}
            >
              <RichTextEditor
                placeholder="Tulis studi kasus di sini..."
                readOnly={readOnly}
              />
            </Form.Item>

            <Row gutter={16}>
              <Col xs={24} md={8}>
                <Form.Item
                  label="Exploring Score"
                  name="score"
                  rules={[{ required: true, message: "Wajib diisi" }]}
                >
                  <InputNumber min={0} max={100} style={{ width: "100%" }} />
                </Form.Item>
              </Col>
              <Col xs={24} md={16}>
                <Form.Item
                  label="Hint / Starter Code (opsional)"
                  name="hint"
                >
                  <Input.TextArea
                    autoSize={{ minRows: 2, maxRows: 6 }}
                    placeholder="Kode awal yang tampil di editor siswa"
                  />
                </Form.Item>
              </Col>
            </Row>

            <Form.Item
              label="URL Gambar (opsional)"
              name="image"
            >
              <Input placeholder="https://..." />
            </Form.Item>

            <Form.Item
              label="Kunci Jawaban Coding (solusi referensi)"
              name="solution_code"
            >
              <Input.TextArea
                autoSize={{ minRows: 3, maxRows: 10 }}
                placeholder="Tulis solusi referensi..."
              />
            </Form.Item>
          </Card>

          <Card
            title="Essay Question"
            style={{ borderRadius: 12, border: "none" }}
          >
            <Form.List name="essays">
              {(fields) => (
                <Space orientation="vertical" style={{ width: "100%" }} size="large">
                  {fields.map(({ key, name, ...restField }, index) => (
                    <Card
                      key={key}
                      title={`Soal Essay ${index + 1}`}
                      type="inner"
                      style={{ marginBottom: 16 }}
                    >
                      <Form.Item {...restField} name={[name, "id"]} hidden>
                        <Input />
                      </Form.Item>

                      <Form.Item
                        {...restField}
                        label="Pertanyaan Essay"
                        name={[name, "essay_question"]}
                        rules={[{ required: true, message: "Wajib diisi" }]}
                      >
                        <RichTextEditor
                          placeholder="Tulis pertanyaan essay..."
                          readOnly={readOnly}
                        />
                      </Form.Item>

                      <Space orientation="vertical" style={{ width: "100%" }}>
                        <Form.Item
                          {...restField}
                          label="Jawaban 1"
                          name={[name, "answer"]}
                          rules={[{ required: true, message: "Wajib diisi" }]}
                        >
                          <Input.TextArea
                            autoSize
                            placeholder="Masukkan teks jawaban 1"
                          />
                        </Form.Item>
                        <Form.Item
                          {...restField}
                          label="Jawaban 2"
                          name={[name, "answer_2"]}
                          rules={[{ required: true, message: "Wajib diisi" }]}
                        >
                          <Input.TextArea
                            autoSize
                            placeholder="Masukkan teks jawaban 2"
                          />
                        </Form.Item>
                        <Form.Item
                          {...restField}
                          label="Jawaban 3"
                          name={[name, "answer_3"]}
                          rules={[{ required: true, message: "Wajib diisi" }]}
                        >
                          <Input.TextArea
                            autoSize
                            placeholder="Masukkan teks jawaban 3"
                          />
                        </Form.Item>
                        <Form.Item
                          {...restField}
                          label="Jawaban 4"
                          name={[name, "answer_4"]}
                          rules={[{ required: true, message: "Wajib diisi" }]}
                        >
                          <Input.TextArea
                            autoSize
                            placeholder="Masukkan teks jawaban 4"
                          />
                        </Form.Item>
                      </Space>
                    </Card>
                  ))}
                </Space>
              )}
            </Form.List>
          </Card>
        </Form>
      </Spin>
    </div>
  );
}
