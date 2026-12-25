"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Alert, App, Card, Col, Empty, Row, Select, Spin, Typography } from "antd";
import { useAuthUser } from "@/features/auth/hooks/useAuthUser";
import { kelasServices } from "@/features/kelas/services/kelasServices";
import { schoolServices } from "@/features/school/services/schoolServices";
import { userServices } from "@/features/user/services/userServices";
import type { Kelas } from "@/features/kelas/types/kelasTypes";
import type { School } from "@/features/school/types/schoolTypes";
import type { User } from "@/features/user/types/userTypes";
import type { Course } from "@/features/course/types/courseTypes";
import { studentCourseServices } from "../services/studentCourseServices";
import StudentReportManager from "./StudentReportManager";

const { Title, Text } = Typography;

function parseId(value: string | null): number | undefined {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : undefined;
}

function toErrorMessage(err: unknown, fallback: string): string {
  return err instanceof Error ? err.message : fallback;
}

export default function TeacherReportManager() {
  const searchParams = useSearchParams();
  const { message } = App.useApp();
  const { user, loading: authLoading } = useAuthUser();

  const [classes, setClasses] = useState<Kelas[]>([]);
  const [students, setStudents] = useState<User[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [schools, setSchools] = useState<School[]>([]);
  const [schoolId, setSchoolId] = useState<number | undefined>();
  const [loading, setLoading] = useState(true);
  const [studentId, setStudentId] = useState<number | undefined>(() =>
    parseId(searchParams.get("studentId")),
  );
  const [courseId, setCourseId] = useState<number | undefined>(() =>
    parseId(searchParams.get("courseId")),
  );

  useEffect(() => {
    if (authLoading || !user) return;

    let active = true;

    void (async () => {
      setLoading(true);
      try {
        const [classRes, courseRes, schoolRes] = await Promise.all([
          kelasServices.getClasses(
            user.role === "teacher" ? { teacher_id: user.id } : {},
          ),
          studentCourseServices.getAllCourses(),
          schoolServices.getSchools(),
        ]);
        const classList = classRes.data ?? [];
        const studentRes = await Promise.all(
          classList.map((kelas) =>
            userServices.getUsers({
              role: "student",
              class_id: kelas.id,
              preload: true,
            }),
          ),
        );

        if (!active) return;
        setClasses(classList);
        setCourses(courseRes.data ?? []);
        setSchools(schoolRes.data ?? []);
        setStudents(studentRes.flatMap((res) => res.data ?? []));
      } catch (err) {
        if (active) {
          message.error(toErrorMessage(err, "Gagal memuat data siswa"));
        }
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [authLoading, user, message]);

  const studentSchoolId = useMemo(() => {
    if (!studentId) return undefined;
    const student = students.find((item) => item.id === studentId);
    if (!student?.class_id) return undefined;
    return classes.find((kelas) => kelas.id === student.class_id)?.school_id;
  }, [classes, students, studentId]);

  const effectiveSchoolId = schoolId ?? studentSchoolId;

  const schoolOptions = useMemo(
    () =>
      schools
        .filter((school) =>
          classes.some((kelas) => kelas.school_id === school.id),
        )
        .map((school) => ({
          label: school.school_name,
          value: school.id,
        })),
    [classes, schools],
  );

  const studentOptions = useMemo(
    () =>
      classes
        .filter((kelas) => kelas.school_id === effectiveSchoolId)
        .map((kelas) => ({
          label: kelas.class_name,
          options: students
            .filter((student) => student.class_id === kelas.id)
            .map((student) => ({ label: student.name, value: student.id })),
        }))
        .filter((group) => group.options.length > 0),
    [classes, students, effectiveSchoolId],
  );

  const courseOptions = useMemo(
    () =>
      courses.map((course) => ({
        label: course.course_name,
        value: course.id,
      })),
    [courses],
  );

  const selectedStudent = students.find((student) => student.id === studentId);

  if (authLoading || loading) {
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

  return (
    <div style={{ maxWidth: 1200, margin: "0 auto" }}>
      <div style={{ marginBottom: 24 }}>
        <Title level={2} style={{ margin: 0, fontWeight: 800, color: "#1F2937" }}>
          Hasil Belajar
        </Title>
        <Text style={{ color: "#6B7280", fontSize: 14 }}>
          Pilih siswa dari kelas yang Anda ajar, lalu pilih course untuk melihat
          hasil belajarnya.
        </Text>
      </div>

      <Card
        variant="borderless"
        style={{
          borderRadius: 16,
          border: "1px solid #E5E7EB",
          boxShadow: "0 4px 16px rgba(0,0,0,0.02)",
          marginBottom: 24,
        }}
        styles={{ body: { padding: 20 } }}
      >
        <Row gutter={[16, 16]}>
          <Col xs={24} md={8}>
            <Text style={{ display: "block", fontWeight: 700, marginBottom: 8 }}>
              Sekolah
            </Text>
            <Select
              style={{ width: "100%" }}
              placeholder="Pilih sekolah"
              showSearch
              optionFilterProp="label"
              value={effectiveSchoolId}
              onChange={(value) => {
                setSchoolId(value);
                setStudentId(undefined);
              }}
              options={schoolOptions}
              notFoundContent="Belum ada sekolah dengan kelas tersedia"
            />
          </Col>
          <Col xs={24} md={8}>
            <Text style={{ display: "block", fontWeight: 700, marginBottom: 8 }}>
              Siswa
            </Text>
            <Select
              style={{ width: "100%" }}
              placeholder={
                effectiveSchoolId ? "Pilih siswa" : "Pilih sekolah terlebih dahulu"
              }
              showSearch
              optionFilterProp="label"
              value={studentId}
              disabled={!effectiveSchoolId}
              onChange={setStudentId}
              options={studentOptions}
              notFoundContent="Belum ada siswa di kelas Anda"
            />
          </Col>
          <Col xs={24} md={8}>
            <Text style={{ display: "block", fontWeight: 700, marginBottom: 8 }}>
              Course
            </Text>
            <Select
              style={{ width: "100%" }}
              placeholder="Pilih course"
              showSearch
              optionFilterProp="label"
              value={courseId}
              onChange={setCourseId}
              options={courseOptions}
            />
          </Col>
        </Row>
      </Card>

      {user?.role === "teacher" && classes.length === 0 && (
        <Alert
          type="warning"
          showIcon
          message="Anda belum mengampu kelas"
          description="Hubungi admin untuk menetapkan Anda sebagai pengajar kelas."
          style={{ marginBottom: 24 }}
        />
      )}

      {studentId && courseId ? (
        <StudentReportManager
          key={`${studentId}-${courseId}`}
          courseId={courseId}
          studentId={studentId}
          backHref="/report"
          subtitle={`Hasil belajar ${selectedStudent?.name ?? "siswa"} pada course ini.`}
          detailHref={(subLessonId) =>
            `/report/${studentId}/${courseId}/${subLessonId}`
          }
        />
      ) : (
        <Card
          variant="borderless"
          style={{ borderRadius: 16, border: "1px solid #E5E7EB" }}
        >
          <Empty description="Pilih sekolah, siswa, dan course untuk melihat hasil belajar" />
        </Card>
      )}
    </div>
  );
}
