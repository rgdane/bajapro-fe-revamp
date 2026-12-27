"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { App, Form, Popconfirm, Space, Tag, Image } from "antd";
import type { ColumnsType } from "antd/es/table";
import { DeleteOutlined, EditOutlined } from "@ant-design/icons";
import { MasterTemplate } from "@/components/templates/MasterTemplate";
import { MasterFormModal } from "@/components/fragments/MasterFormModal";
import { Button } from "@/components/ui/Button";
import { resolveBadgeImage } from "@/lib/imageUrl";
import { useBadge } from "../hooks/useBadge";
import { BadgeFormFields } from "./BadgeFormFields";
import type { Badge, BadgeFormValues } from "../types/badgeTypes";

export default function MasterBadge() {
  const { message } = App.useApp();
  const { badges, loading, error, createBadge, updateBadge, deleteBadge } = useBadge();
  const [form] = Form.useForm<BadgeFormValues>();
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [editing, setEditing] = useState<Badge | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (error) message.error(error);
  }, [error, message]);

  const openCreate = useCallback(() => {
    setModalMode("create");
    setEditing(null);
    form.resetFields();
    setModalOpen(true);
  }, [form]);

  const openEdit = useCallback((record: Badge) => {
    setModalMode("edit");
    setEditing(record);
    setModalOpen(true);
  }, []);

  const editInitialValues = useMemo(
    () =>
      editing
        ? {
            name: editing.name,
            image: editing.image,
            min_score: editing.min_score,
            max_score: editing.max_score,
            isactive: editing.isactive,
          }
        : undefined,
    [editing],
  );

  const createInitialValues = useMemo<Partial<BadgeFormValues>>(
    () => ({ isactive: true }),
    [],
  );

  const closeModal = useCallback(() => {
    setModalOpen(false);
    setEditing(null);
    form.resetFields();
  }, [form]);

  const handleDelete = useCallback(
    async (record: Badge) => {
      try {
        await deleteBadge(record.id);
        message.success("Badge berhasil dihapus");
      } catch (err) {
        message.error(err instanceof Error ? err.message : "Gagal menghapus badge");
      }
    },
    [deleteBadge, message],
  );

  const filtered = useMemo(() => {
    if (!search) return badges;
    const q = search.toLowerCase();
    return badges.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        String(b.min_score).includes(q) ||
        String(b.max_score).includes(q),
    );
  }, [search, badges]);

  const columns: ColumnsType<Badge> = useMemo(
    () => [
      {
        title: "Ikon",
        dataIndex: "image",
        key: "image",
        width: 90,
        render: (url: string) =>
          url ? (
            <Image
              src={resolveBadgeImage(url)}
              alt="badge"
              width={40}
              height={40}
              style={{ objectFit: "contain", borderRadius: 8 }}
            />
          ) : (
            "-"
          ),
      },
      { title: "Nama Badge", dataIndex: "name", key: "name" },
      {
        title: "Rentang Skor",
        key: "score",
        render: (_, r) => `${r.min_score} - ${r.max_score}`,
      },
      {
        title: "Status",
        key: "isactive",
        render: (_, r) => (r.isactive ? <Tag color="green">Aktif</Tag> : <Tag color="red">Nonaktif</Tag>),
      },
      {
        title: "Aksi",
        key: "action",
        width: 180,
        render: (_, record) => (
          <Space size={0}>
            <Button type="link" icon={<EditOutlined />} onClick={() => openEdit(record)}>
              Edit
            </Button>
            <Popconfirm
              title="Hapus badge ini?"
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
    [handleDelete, openEdit],
  );

  const handleSubmit = async (values: BadgeFormValues) => {
    setSubmitting(true);
    try {
      const payload: BadgeFormValues = {
        name: values.name.trim(),
        image: values.image,
        min_score: Number(values.min_score),
        max_score: Number(values.max_score),
        isactive: values.isactive ?? true,
      };
      if (modalMode === "create") {
        await createBadge(payload);
        message.success("Badge berhasil ditambahkan");
      } else if (editing) {
        await updateBadge(editing.id, payload);
        message.success("Badge berhasil diperbarui");
      }
      closeModal();
    } catch (err) {
      message.error(err instanceof Error ? err.message : "Terjadi kesalahan");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <MasterTemplate<Badge>
        title="List Badge"
        subtitle="Kelola lencana pencapaian berdasarkan skor pengguna"
        addLabel="Tambah Badge"
        onAdd={openCreate}
        onSearch={setSearch}
        searchPlaceholder="Cari nama atau skor"
        tableProps={{ columns, dataSource: filtered, loading }}
      />

      <MasterFormModal<BadgeFormValues>
        open={modalOpen}
        mode={modalMode}
        title={modalMode === "create" ? "Tambah Badge" : "Edit Badge"}
        form={form}
        initialValues={modalMode === "edit" ? editInitialValues : (createInitialValues as BadgeFormValues)}
        onCancel={closeModal}
        onSubmit={handleSubmit}
        submitLoading={submitting}
        fields={<BadgeFormFields />}
      />
    </>
  );
}
