"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { App, Popconfirm, Select, Space, Tag } from "antd";
import type { ColumnsType } from "antd/es/table";
import { DeleteOutlined, EditOutlined, EyeOutlined } from "@ant-design/icons";
import { MasterTemplate } from "@/components/templates/MasterTemplate";
import { Button } from "@/components/ui/Button";
import { useAuthUser } from "@/features/auth/hooks/useAuthUser";
import { courseServices } from "@/features/course/services/courseServices";
import type {
  Course,
  Lesson,
  SubLesson,
} from "@/features/course/types/courseTypes";
import { useQuestion } from "../hooks/useQuestion";
import type { CodeQuestion } from "../types/questionTypes";

function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

export default function MasterQuestion() {
  const router = useRouter();
  const { message } = App.useApp();
  const { isTeacher } = useAuthUser();
  const { questions, loading, error, fetchBySubLesson, removeQuestion, reset } =
    useQuestion();

  const [courses, setCourses] = useState<Course[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [subLessons, setSubLessons] = useState<SubLesson[]>([]);

  const [courseId, setCourseId] = useState<number | undefined>();
  const [lessonId, setLessonId] = useState<number | undefined>();
  const [subLessonId, setSubLessonId] = useState<number | undefined>();
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (error) message.error(error);
  }, [error, message]);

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

  const handleCourseChange = useCallback(
    async (value: number | undefined) => {
      reset();
      setCourseId(value);
      setLessonId(undefined);
      setSubLessonId(undefined);
      setLessons([]);
      setSubLessons([]);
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
    [message, reset],
  );

  const handleLessonChange = useCallback(
    async (value: number | undefined) => {
      reset();
      setLessonId(value);
      setSubLessonId(undefined);
      setSubLessons([]);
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
    [message, reset],
  );

  const handleSubLessonChange = useCallback(
    (value: number | undefined) => {
      reset();
      setSubLessonId(value);
      if (value) {
        void fetchBySubLesson(value);
      }
    },
    [fetchBySubLesson, reset],
  );

  const handleAdd = useCallback(() => {
    if (!subLessonId) {
      message.warning("Pilih Course, Lesson, dan Sub Lesson terlebih dahulu");
      return;
    }
    if (questions.length > 0) {
      message.warning(
        "Sub lesson ini sudah memiliki soal. Gunakan Edit pada soal yang ada.",
      );
      return;
    }
    router.push(`/manage-material/question/add?subLessonId=${subLessonId}`);
  }, [message, questions.length, router, subLessonId]);

  const handleDelete = useCallback(
    async (record: CodeQuestion) => {
      try {
        await removeQuestion(record.id);
        message.success("Soal berhasil dihapus");
        if (subLessonId) await fetchBySubLesson(subLessonId);
      } catch (err) {
        message.error(err instanceof Error ? err.message : "Gagal menghapus");
      }
    },
    [fetchBySubLesson, message, removeQuestion, subLessonId],
  );

  const filtered = useMemo(() => {
    if (!search) return questions;
    const q = search.toLowerCase();
    return questions.filter((item) =>
      stripHtml(item.code_question ?? "").toLowerCase().includes(q),
    );
  }, [questions, search]);

  const columns: ColumnsType<CodeQuestion> = useMemo(
    () => [
      {
        title: "No",
        key: "no",
        width: 60,
        align: "center",
        render: (_text, _record, index) => index + 1,
      },
      {
        title: "Soal",
        key: "code_question",
        render: (_, record) => {
          const text = stripHtml(record.code_question ?? "");
          return text.length > 100 ? `${text.slice(0, 100)}...` : text;
        },
      },
      {
        title: "Score",
        dataIndex: "score",
        key: "score",
        width: 100,
      },
      {
        title: "Status",
        key: "isactive",
        width: 100,
        render: (_, record) =>
          record.isactive ? (
            <Tag color="green">Aktif</Tag>
          ) : (
            <Tag color="red">Nonaktif</Tag>
          ),
      },
      {
        title: "Aksi",
        key: "action",
        width: 180,
        render: (_, record) =>
          isTeacher ? (
            <Space size={0}>
              <Button
                type="link"
                icon={<EyeOutlined />}
                onClick={() =>
                  router.push(`/manage-material/question/${record.id}`)
                }
              >
                Detail
              </Button>
            </Space>
          ) : (
            <Space size={0}>
              <Button
                type="link"
                icon={<EditOutlined />}
                onClick={() =>
                  router.push(`/manage-material/question/${record.id}`)
                }
              >
                Edit
              </Button>
              <Popconfirm
                title="Hapus soal ini?"
                description="Semua essay pada soal ini ikut terhapus."
                okText="Hapus"
                cancelText="Batal"
                okButtonProps={{ danger: true }}
                onConfirm={() => handleDelete(record)}
              >
                <Button type="link" danger icon={<DeleteOutlined />}>
                  Hapus
                </Button>
              </Popconfirm>
            </Space>
          ),
      },
    ],
    [handleDelete, isTeacher, router],
  );

  return (
    <MasterTemplate<CodeQuestion>
      title="List Question"
      subtitle="Kelola soal coding dan essay per sub lesson"
      addLabel="Tambah Soal"
      onAdd={isTeacher ? undefined : handleAdd}
      onSearch={setSearch}
      onSearchChange={setSearch}
      searchPlaceholder="Cari soal"
      showFilter={false}
      extraActions={
        <Space wrap>
          <Select
            style={{ width: 170 }}
            size="large"
            placeholder="Course"
            allowClear
            value={courseId}
            options={courses.map((c) => ({
              label: c.course_name,
              value: c.id,
            }))}
            onChange={(val) => void handleCourseChange(val)}
            showSearch
            optionFilterProp="label"
          />
          <Select
            style={{ width: 170 }}
            size="large"
            placeholder="Lesson"
            allowClear
            disabled={!courseId}
            value={lessonId}
            options={lessons.map((l) => ({ label: l.title, value: l.id }))}
            onChange={(val) => void handleLessonChange(val)}
            showSearch
            optionFilterProp="label"
          />
          <Select
            style={{ width: 170 }}
            size="large"
            placeholder="Sub Lesson"
            allowClear
            disabled={!lessonId}
            value={subLessonId}
            options={subLessons.map((s) => ({ label: s.title, value: s.id }))}
            onChange={(val) => handleSubLessonChange(val)}
            showSearch
            optionFilterProp="label"
          />
        </Space>
      }
      tableProps={{
        columns,
        dataSource: filtered,
        loading,
      }}
    />
  );
}
