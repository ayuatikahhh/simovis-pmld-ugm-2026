"use client";

import clsx from "clsx";
import { FileVideo, Upload, X } from "lucide-react";
import { useId, useRef, useState } from "react";
import type { DragEvent } from "react";

type FileDropzoneProps = {
  label: string;
  file: File | null;
  onFile: (file: File | null) => void;
  accept?: string;
  formats?: string;
  error?: string;
};

function formatSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** Area unggah berkas (Figma › Upload Video): tarik-lepas atau klik untuk memilih. */
export function FileDropzone({
  label,
  file,
  onFile,
  accept = ".mp4,.avi,.mkv,video/mp4,video/x-msvideo,video/x-matroska",
  formats = "Format yang didukung: MP4, AVI, MKV",
  error,
}: FileDropzoneProps) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    onFile(e.dataTransfer.files?.[0] ?? null);
  };

  return (
    <div className="flex w-full flex-col gap-2.5">
      <label htmlFor={id} className="text-[13px] leading-4 font-medium tracking-[0.1px] text-ink">
        {label}
      </label>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={clsx(
          "relative flex h-[140px] items-center justify-center rounded-md border border-dashed bg-surface px-4 py-5 shadow-sm transition-[border-color,background-color] duration-200 ease-out-soft",
          error ? "border-danger" : dragging ? "border-primary bg-[#f9edff]" : "border-outline-strong hover:border-primary",
        )}
      >
        <input
          ref={inputRef}
          id={id}
          type="file"
          accept={accept}
          className="absolute inset-0 size-full cursor-pointer opacity-0"
          aria-describedby={error ? `${id}-err` : undefined}
          onChange={(e) => onFile(e.target.files?.[0] ?? null)}
        />
        {file ? (
          <div className="pointer-events-none z-10 flex w-full items-center gap-3">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-md bg-surface-container-high">
              <FileVideo size={24} strokeWidth={1.5} aria-hidden />
            </span>
            <span className="flex min-w-0 flex-1 flex-col text-left">
              <span className="truncate text-sm leading-5 font-medium text-ink">{file.name}</span>
              <span className="text-xs leading-4 text-ink-2">{formatSize(file.size)}</span>
            </span>
            <button
              type="button"
              aria-label="Hapus berkas"
              onClick={(e) => {
                e.preventDefault();
                onFile(null);
                if (inputRef.current) inputRef.current.value = "";
              }}
              className="pointer-events-auto relative z-20 flex size-8 items-center justify-center rounded-md text-ink-2 transition-colors hover:bg-surface-container-high hover:text-ink"
            >
              <X size={18} strokeWidth={1.5} aria-hidden />
            </button>
          </div>
        ) : (
          <div className="pointer-events-none flex flex-col items-center gap-2 p-5">
            <span className="flex size-11 items-center justify-center rounded-md bg-surface-container-high p-2.5">
              <Upload size={24} strokeWidth={1.5} aria-hidden />
            </span>
            <span className="flex flex-col items-center gap-1 text-[10px] leading-[13px] text-ink-2">
              <span>
                Tarik berkas video ke sini, atau <span className="text-primary underline">klik untuk memilih</span>
              </span>
              <span>{formats}</span>
            </span>
          </div>
        )}
      </div>
      {error && (
        <p id={`${id}-err`} className="text-[10px] leading-[13px] text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
