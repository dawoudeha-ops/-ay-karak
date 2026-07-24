import React, { useRef, useState } from "react";
import axios from "axios";
import { Upload, X, Loader2 } from "lucide-react";
import { API, useApp } from "@/context/AppContext";
import { toast } from "sonner";

/**
 * ImageUpload: drag-drop + click file input.
 * Uploads to /api/admin/upload, returns backend URL.
 * Props: value, onChange(url), label
 */
export const ImageUpload = ({ value, onChange, label, testId = "image-upload" }) => {
  const { authHeaders } = useApp();
  const inputRef = useRef();
  const [uploading, setUploading] = useState(false);
  const [drag, setDrag] = useState(false);

  const backendUrl = process.env.REACT_APP_BACKEND_URL;
  const displayUrl = value?.startsWith("/api/") ? `${backendUrl}${value}` : value;

  const upload = async (file) => {
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) return toast.error("Max 8MB");
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await axios.post(`${API}/admin/upload`, fd, {
        headers: { ...authHeaders(), "Content-Type": "multipart/form-data" },
      });
      onChange(res.data.url);
      toast.success("Uploaded");
    } catch (e) {
      toast.error("Upload failed");
    } finally { setUploading(false); }
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDrag(false);
    upload(e.dataTransfer.files?.[0]);
  };

  return (
    <div>
      {label && <label className="text-xs uppercase tracking-widest text-gold block mb-2">{label}</label>}
      <div
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
        data-testid={testId}
        className={`relative cursor-pointer rounded-xl border-2 border-dashed transition-colors ${drag ? "border-[var(--gold)] bg-[var(--gold)]/5" : "border-white/10 hover:border-[var(--gold)]/40"} bg-brown-deep min-h-[140px] flex items-center justify-center overflow-hidden`}
      >
        <input ref={inputRef} type="file" accept="image/*" hidden onChange={(e) => upload(e.target.files?.[0])} />
        {uploading ? (
          <div className="flex flex-col items-center gap-2 text-gold py-6">
            <Loader2 className="animate-spin" /> <span className="text-xs uppercase tracking-widest">Uploading…</span>
          </div>
        ) : displayUrl ? (
          <>
            <img src={displayUrl} alt="" className="w-full h-40 object-cover" />
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); onChange(""); }}
              className="absolute top-2 end-2 w-8 h-8 rounded-full bg-black/70 text-cream hover:bg-red-500/70 flex items-center justify-center"
              data-testid={`${testId}-clear`}
            >
              <X size={14} />
            </button>
          </>
        ) : (
          <div className="flex flex-col items-center gap-2 text-cream/60 py-6 px-4 text-center">
            <Upload className="text-gold" size={24} />
            <span className="text-sm">Drop image or click to upload</span>
            <span className="text-xs text-cream/40">PNG · JPG · WebP · max 8MB</span>
          </div>
        )}
      </div>
      <div className="mt-2 flex items-center gap-2">
        <span className="text-[10px] uppercase tracking-widest text-cream/40">or paste URL</span>
        <input
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder="https://..."
          className="flex-1 bg-transparent border border-white/5 rounded px-2 py-1 text-xs text-cream/70 focus:outline-none focus:border-[var(--gold)]/40"
        />
      </div>
    </div>
  );
};
