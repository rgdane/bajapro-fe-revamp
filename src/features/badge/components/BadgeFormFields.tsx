"use client";

import React from "react";
import { Form, Input, InputNumber, Switch } from "antd";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { resolveBadgeImage } from "@/lib/imageUrl";

export function BadgeFormFields() {
  return (
    <>
      <Form.Item label="Nama Badge" name="name" rules={[{ required: true, message: "Nama badge wajib diisi" }]}>
        <Input placeholder="Misal: Si Jagoan" size="large" />
      </Form.Item>

      <Form.Item
        label="Ikon Badge (Maks 5MB, JPG/PNG/WEBP/GIF)"
        name="image"
        rules={[{ required: true, message: "Ikon wajib diupload" }]}
      >
        <ImageUpload resolveSrc={resolveBadgeImage} previewWidth={120} />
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
