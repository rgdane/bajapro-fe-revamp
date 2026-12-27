"use client";

import React from "react";
import { Card } from "antd";

export default function ReportPageContainer({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div style={{ padding: 24 }}>
      <Card
        style={{
          borderRadius: 12,
          padding: 12,
          border: "1px solid #f0f0f0",
        }}
      >
        {children}
      </Card>
    </div>
  );
}
