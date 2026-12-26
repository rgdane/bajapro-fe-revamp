"use client";

import React, { useEffect, useMemo } from "react";
import { App, Modal, Select } from "antd";
import { useClassCourses } from "../hooks/useClassCourses";

interface ClassCourseModalProps {
  classId: number;
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
}

export function ClassCourseModal({
  classId,
  open,
  onClose,
  onSaved,
}: ClassCourseModalProps) {
  const { message } = App.useApp();
  const { courses, selectedIds, setSelectedIds, loading, saving, loaded, error, save } =
    useClassCourses(open ? classId : null, open);

  useEffect(() => {
    if (open && error) message.error(error);
  }, [open, error, message]);

  const options = useMemo(
    () =>
      courses.map((course) => ({
        label: course.course_name,
        value: course.id,
        disabled: course.isactive === false && !selectedIds.includes(course.id),
      })),
    [courses, selectedIds],
  );

  const handleOk = async () => {
    if (loading || error || !loaded) return;
    try {
      await save(selectedIds);
      message.success("Course kelas disimpan");
      onSaved();
      onClose();
    } catch (err) {
      message.error(
        err instanceof Error ? err.message : "Gagal menyimpan course kelas",
      );
    }
  };

  return (
    <Modal
      open={open}
      title="Atur Course Kelas"
      onCancel={onClose}
      onOk={handleOk}
      okText="Simpan"
      cancelText="Batal"
      confirmLoading={saving}
      okButtonProps={{ disabled: loading || !!error || !loaded }}
    >
      <Select
        mode="multiple"
        style={{ width: "100%" }}
        placeholder="Pilih course untuk kelas ini"
        options={options}
        value={selectedIds}
        onChange={setSelectedIds}
        loading={loading}
        disabled={loading}
        showSearch
        optionFilterProp="label"
        allowClear
      />
    </Modal>
  );
}

export default ClassCourseModal;