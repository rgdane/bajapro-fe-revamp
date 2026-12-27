"use client";

import React, { useState } from "react";
import { App, Button, Image, Space, Upload } from "antd";
import { DeleteOutlined, LoadingOutlined, UploadOutlined } from "@ant-design/icons";
import { uploadService } from "@/lib/uploadService";
import { resolveImageUrl } from "@/lib/imageUrl";

export const DEFAULT_IMAGE_ACCEPT = ["image/png", "image/jpeg", "image/webp", "image/gif"];
export const DEFAULT_IMAGE_MAX_MB = 5;

export interface ImageUploadProps {
  value?: string;
  onChange?: (url: string) => void;
  readOnly?: boolean;
  /** MIME yang diizinkan. Default: png, jpeg, webp, gif. */
  accept?: string[];
  /** Batas ukuran dalam MB. Default 5 (sesuai batas backend). */
  maxSizeMB?: number;
  /** Pemetaan URL/berkas untuk preview. Default resolveImageUrl. */
  resolveSrc?: (value?: string | null) => string;
  previewWidth?: number;
  hint?: string;
}

export function ImageUpload({
  value,
  onChange,
  readOnly = false,
  accept = DEFAULT_IMAGE_ACCEPT,
  maxSizeMB = DEFAULT_IMAGE_MAX_MB,
  resolveSrc = resolveImageUrl,
  previewWidth = 220,
  hint,
}: ImageUploadProps) {
  const { message } = App.useApp();
  const [uploading, setUploading] = useState(false);

  const handleBeforeUpload = async (file: File) => {
    if (!accept.includes(file.type)) {
      const list = accept.map((type) => type.replace("image/", "").toUpperCase()).join(", ");
      message.error(`Format harus ${list}.`);
      return Upload.LIST_IGNORE;
    }
    if (file.size / 1024 / 1024 > maxSizeMB) {
      message.error(`Ukuran gambar maksimal ${maxSizeMB} MB.`);
      return Upload.LIST_IGNORE;
    }
    try {
      setUploading(true);
      const url = await uploadService.uploadImage(file);
      onChange?.(url);
      message.success("Gambar berhasil diunggah");
    } catch (err) {
      message.error(err instanceof Error ? err.message : "Gagal mengunggah gambar.");
    } finally {
      setUploading(false);
    }
    // Cegah antd mengunggah otomatis; kita kirim sendiri ke backend.
    return false;
  };

  if (readOnly) {
    return value ? (
      <Image
        src={resolveSrc(value)}
        alt="gambar"
        width={previewWidth}
        style={{ borderRadius: 8, objectFit: "cover" }}
      />
    ) : null;
  }

  return (
    <Space orientation="vertical" size={8}>
      {value ? (
        <Image
          src={resolveSrc(value)}
          alt="gambar"
          width={previewWidth}
          style={{ borderRadius: 8, objectFit: "cover" }}
        />
      ) : null}
      <Space>
        <Upload accept={accept.join(",")} showUploadList={false} beforeUpload={handleBeforeUpload}>
          <Button
            icon={uploading ? <LoadingOutlined /> : <UploadOutlined />}
            loading={uploading}
          >
            {value ? "Ganti Gambar" : "Unggah Gambar"}
          </Button>
        </Upload>
        {value ? (
          <Button danger icon={<DeleteOutlined />} onClick={() => onChange?.("")}>
            Hapus
          </Button>
        ) : null}
      </Space>
      {hint ? <span style={{ color: "#8c8c8c", fontSize: 12 }}>{hint}</span> : null}
    </Space>
  );
}

export default ImageUpload;
