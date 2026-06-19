"use client";

import { useState } from "react";
import { Upload } from "lucide-react";

interface GalleryImageUploadProps {
  onUploaded: (url: string) => void;
}

export default function GalleryImageUpload({ onUploaded }: GalleryImageUploadProps) {
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (res.ok && data.url) {
        onUploaded(data.url);
      } else {
        alert(data.error || "Upload failed");
      }
    } catch {
      alert("Upload failed");
    }
    setUploading(false);
    e.target.value = "";
  };

  return (
    <label className="inline-flex items-center gap-2 btn-outline text-sm py-2 cursor-pointer">
      <Upload className="w-4 h-4" />
      {uploading ? "Uploading..." : "Upload Hospital Image"}
      <input
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="hidden"
        onChange={handleUpload}
        disabled={uploading}
      />
    </label>
  );
}
