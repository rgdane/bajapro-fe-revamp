"use client";

import React, { useEffect, useState } from "react";
import { Form, Input, InputNumber, Switch, Upload, App, Spin } from "antd";
import { LoadingOutlined, PlusOutlined } from "@ant-design/icons";
import Image from "next/image";

export function BadgeFormFields() {
  const form = Form.useFormInstance();
  const { message } = App.useApp();
  const [uploading, setUploading] = useState(false);
  const imageUrl = Form.useWatch("image", form) as string | undefined;

  useEffect(() => {
    // ensure switch has default when creating
  }, []);

  return (
    <>
      <Form.Item label="Nama Badge" name="name" rules={[{ required: true, message: "Nama badge wajib diisi" }]}>
        <Input placeholder="Misal: Si Jagoan" size="large" />
      </Form.Item>

      <Form.Item
        label="Ikon Badge (Maks 2MB, JPG/PNG)"
        name="image"
        rules={[{ required: true, message: "Ikon wajib diupload" }]}
      >
        <Upload
          name="file"
          listType="picture-card"
          showUploadList={false}
          beforeUpload={async (file) => {
            const isJpgOrPng = file.type === "image/jpeg" || file.type === "image/png";
            if (!isJpgOrPng) {
              message.error("Hanya bisa upload file JPG atau PNG.");
              return Upload.LIST_IGNORE;
            }
            const isLt2M = file.size / 1024 / 1024 < 2;
            if (!isLt2M) {
              message.error("Ukuran gambar maksimal 2MB.");
              return Upload.LIST_IGNORE;
            }
            try {
              setUploading(true);
              const formData = new FormData();
              formData.append("file", file);
              const res = await fetch("/api/upload", { method: "POST", body: formData });
              const data = (await res.json()) as { success?: boolean; url?: string; error?: string };
              if (res.ok && data.success && data.url) {
                form.setFieldsValue({ image: data.url });
              } else {
                message.error(data.error || "Gagal mengunggah gambar.");
              }
            } catch {
              message.error("Terjadi kesalahan saat mengunggah gambar.");
            } finally {
              setUploading(false);
            }
            return false;
          }}
        >
          {uploading ? (
            <div>
              <Spin indicator={<LoadingOutlined style={{ fontSize: 24 }} spin />} />
              <div style={{ marginTop: 8 }}>Mengupload...</div>
            </div>
          ) : imageUrl ? (
            <Image
              src={imageUrl}
              alt="ikon"
              width={100}
              height={100}
              style={{ width: "100%", height: "100%", objectFit: "contain", borderRadius: 8 }}
            />
          ) : (
            <div>
              <PlusOutlined />
              <div style={{ marginTop: 8 }}>Upload Gambar</div>
            </div>
          )}
        </Upload>
      </Form.Item>

      <div style={{ display: "flex", gap: 16 }}>
        <Form.Item style={{ flex: 1 }} label="Skor Minimal" name="min_score" rules={[{ required: true, message: "Wajib diisi" }]}>
          <InputNumber style={{ width: "100%" }} size="large" min={0} />
        </Form.Item>
        <Form.Item style={{ flex: 1 }} label="Skor Maksimal" name="max_score" rules={[{ required: true, message: "Wajib diisi" }]}>
          <InputNumber style={{ width: "100%" }} size="large" min={0} />
        </Form.Item>
      </div>

      <Form.Item label="Status Aktif" name="isactive" valuePropName="checked" initialValue={true}>
        <Switch checkedChildren="Aktif" unCheckedChildren="Nonaktif" />
      </Form.Item>
    </>
  );
}

export default BadgeFormFields;
