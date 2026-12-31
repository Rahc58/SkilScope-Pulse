import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  CloudArrowUp,
  Desktop,
  FileText,
  GoogleLogo,
  Image as ImageIcon,
  LinkSimple,
  X,
  Warning,
  CheckCircle,
  ArrowSquareOut,
} from "@phosphor-icons/react";

const MAX_BYTES = 5 * 1024 * 1024;
const BASE_EASE = [0.22, 1, 0.36, 1];

export default function ResumeDropzone({
  file,
  onFileSelect,
  driveUrl = "",
  onDriveUrlChange,
  sourceMode = "device",
  onSourceModeChange,
}) {
  const [isDragging, setIsDragging] = useState(false);
  const [thumbUrl, setThumbUrl] = useState("");

  useEffect(() => {
    if (file && file.type?.startsWith("image/")) {
      const url = URL.createObjectURL(file);
      setThumbUrl(url);
      return () => URL.revokeObjectURL(url);
    }
    setThumbUrl("");
  }, [file]);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const dropped = e.dataTransfer.files?.[0];
    if (dropped) {
      onSourceModeChange?.("device");
      onFileSelect(dropped);
    }
  };

  const isTooLarge = file && file.size > MAX_BYTES;
  const isImage = file && file.type?.startsWith("image/");
  const fileSizeLabel = file
    ? file.size >= 1024 * 1024
      ? `${(file.size / (1024 * 1024)).toFixed(2)} MB`
      : `${Math.max(1, Math.round(file.size / 1024))} KB`
    : "";

  return (
    <div className="space-y-4">
      {/* Source & Multi-format Selector Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1.5 p-1 rounded-xl bg-[var(--sp-surface-muted)] border border-[var(--sp-border)]">
          <button
            type="button"
            onClick={() => onSourceModeChange?.("device")}
            className={`touch-target inline-flex items-center gap-2 px-3.5 py-2 rounded-lg caption-3 transition-colors duration-200 ${
              sourceMode === "device"
                ? "bg-[var(--sp-surface)] text-[var(--sp-text)] shadow-sm"
                : "text-[var(--sp-text-muted)] hover:text-[var(--sp-text)]"
            }`}
          >
            <Desktop size={16} weight="bold" />
            <span>From device</span>
          </button>

          <button
            type="button"
            onClick={() => onSourceModeChange?.("drive")}
            className={`touch-target inline-flex items-center gap-2 px-3.5 py-2 rounded-lg caption-3 transition-colors duration-200 ${
              sourceMode === "drive"
                ? "bg-[var(--sp-surface)] text-[var(--sp-text)] shadow-sm"
                : "text-[var(--sp-text-muted)] hover:text-[var(--sp-text)]"
            }`}
          >
            <GoogleLogo size={16} weight="bold" className="text-[var(--sp-accent-text)]" />
            <span>Google Drive</span>
          </button>
        </div>

        {/* Supported formats badges */}
        <div className="flex flex-wrap items-center gap-1.5">
          {["PDF", "DOCX", "PNG / JPG Photo"].map((fmt) => (
            <span
              key={fmt}
              className="caption-5 px-2.5 py-1 rounded-lg bg-[var(--sp-surface-muted)] border border-[var(--sp-border)] text-[var(--sp-text-muted)]"
            >
              {fmt}
            </span>
          ))}
        </div>
      </div>

      {/* MODE A: DEVICE UPLOAD DROPZONE */}
      {sourceMode === "device" && (
        <motion.label
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          animate={{
            scale: isDragging ? 1.01 : 1,
          }}
          transition={{ duration: 0.25, ease: BASE_EASE }}
          className={`relative overflow-hidden flex flex-col items-center justify-center border-2 border-dashed rounded-2xl p-6 sm:p-8 cursor-pointer transition-colors text-center min-h-[180px] ${
            isDragging
              ? "border-[var(--sp-accent)] bg-blue-50/80 dark:bg-blue-950/30"
              : "border-[var(--sp-border)] bg-[var(--sp-surface-muted)]/70 hover:bg-[var(--sp-surface-muted)]"
          }`}
        >
          <div className="relative mb-3 flex items-center justify-center">
            <motion.div
              animate={isDragging ? { x: -14, rotate: -8 } : { x: -8, rotate: -4 }}
              transition={{ duration: 0.25, ease: BASE_EASE }}
              className="absolute w-12 h-14 rounded-xl bg-blue-100 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800"
            />
            <motion.div
              animate={isDragging ? { x: 14, rotate: 8 } : { x: 8, rotate: 4 }}
              transition={{ duration: 0.25, ease: BASE_EASE }}
              className="absolute w-12 h-14 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800"
            />
            <motion.div
              animate={isDragging ? { y: -4, scale: 1.06 } : { y: 0, scale: 1 }}
              transition={{ duration: 0.25, ease: BASE_EASE }}
              className="relative z-10 w-14 h-14 rounded-2xl bg-[var(--sp-surface)] border border-[var(--sp-border)] shadow-sm flex items-center justify-center"
            >
              <CloudArrowUp size={28} weight="duotone" className="text-[var(--sp-accent-text)]" />
            </motion.div>
          </div>

          <span className="title-3 text-[var(--sp-text)]">
            {isDragging ? "Drop your resume here" : "Upload your CV or resume"}
          </span>
          <span className="caption-4 text-[var(--sp-text-muted)] mt-1">
            Drag and drop or click to choose PDF, DOCX, or a clear photo (PNG, JPG, WEBP · Max 5MB)
          </span>

          <input
            type="file"
            accept=".pdf,.docx,.png,.jpg,.jpeg,.webp"
            onChange={(e) => {
              const chosen = e.target.files?.[0];
              if (chosen) onFileSelect(chosen);
            }}
            className="hidden"
          />
        </motion.label>
      )}

      {/* MODE B: GOOGLE DRIVE LINK UPLOAD */}
      {sourceMode === "drive" && (
        <div className="rounded-2xl border border-[var(--sp-border)] bg-[var(--sp-surface-muted)] p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="title-4 text-[var(--sp-text)]">
                Import from Google Drive
              </p>
              <p className="caption-5 text-[var(--sp-text-muted)]">
                Paste a shared Google Drive file link or Google Doc URL (set access to Anyone with the link)
              </p>
            </div>
            <a
              href="https://drive.google.com"
              target="_blank"
              rel="noreferrer"
              className="touch-target inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[var(--sp-surface)] border border-[var(--sp-border)] caption-3 text-[var(--sp-text)] hover:bg-[var(--sp-surface-muted)]"
            >
              <span>Open Google Drive</span>
              <ArrowSquareOut size={14} />
            </a>
          </div>

          <div className="relative">
            <LinkSimple size={16} className="text-[var(--sp-text-muted)] absolute left-3 top-3.5" />
            <input
              type="url"
              aria-label="Google Drive file URL"
              placeholder="https://drive.google.com/file/d/..."
              value={driveUrl}
              onChange={(e) => {
                onFileSelect(null);
                onDriveUrlChange?.(e.target.value);
              }}
              className="style-neu-input w-full pl-9 pr-3 py-2.5 rounded-lg body-6"
            />
          </div>
        </div>
      )}

      {/* Selected Device File Pill / Empty Cue */}
      {sourceMode === "device" && !file && (
        <p className="caption-5 text-[var(--sp-text-muted)]">
          No file selected yet. Choose a PDF, DOCX, or photo resume above to begin.
        </p>
      )}

      <AnimatePresence>
        {sourceMode === "device" && file && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            role={isTooLarge ? "alert" : "status"}
            className={`flex items-center justify-between gap-3 px-4 py-3 rounded-xl border text-sm ${
              isTooLarge
                ? "bg-red-50 dark:bg-red-950/30 border-red-300 dark:border-red-800 text-red-800 dark:text-red-200"
                : "bg-[var(--sp-surface)] border-[var(--sp-border)] text-[var(--sp-text)]"
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              {thumbUrl ? (
                <img
                  src={thumbUrl}
                  alt="Resume photo preview"
                  className="w-10 h-10 rounded-lg object-cover border border-[var(--sp-border)] shrink-0"
                />
              ) : (
                <div
                  className={`p-2 rounded-lg shrink-0 ${
                    isTooLarge
                      ? "bg-red-100 dark:bg-red-900/50 text-red-700 dark:text-red-300"
                      : "bg-[var(--sp-surface-muted)] text-[var(--sp-accent-text)]"
                  }`}
                >
                  {isImage ? <ImageIcon size={18} /> : <FileText size={18} />}
                </div>
              )}

              <div className="min-w-0">
                <p className="title-4 truncate">{file.name}</p>
                <p className="caption-5 text-[var(--sp-text-muted)] flex items-center gap-1.5">
                  <span>{fileSizeLabel}</span>
                  <span>·</span>
                  {isTooLarge ? (
                    <span className="inline-flex items-center gap-1 font-semibold text-red-700 dark:text-red-300">
                      <Warning size={14} />
                      Exceeds 5MB limit
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-300 font-semibold">
                      <CheckCircle size={14} weight="fill" />
                      Ready to analyze
                    </span>
                  )}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onFileSelect(null)}
              aria-label="Remove selected file"
              className="touch-target w-11 h-11 inline-flex items-center justify-center rounded-xl text-[var(--sp-text-muted)] hover:text-[var(--sp-text)] hover:bg-[var(--sp-surface-muted)] transition-colors shrink-0"
              title="Remove file"
            >
              <X size={16} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
