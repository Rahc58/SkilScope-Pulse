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
        <div className="inline-flex items-center gap-1.5 p-1 rounded-xl bg-zinc-100 dark:bg-[#1F1F1F] border border-zinc-200 dark:border-[#272727]">
          <button
            type="button"
            onClick={() => onSourceModeChange?.("device")}
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg caption-3 transition-colors duration-200 ${
              sourceMode === "device"
                ? "bg-white dark:bg-[#181818] text-zinc-950 dark:text-white shadow-sm"
                : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
            }`}
          >
            <Desktop size={15} weight="bold" />
            <span>From device</span>
          </button>

          <button
            type="button"
            onClick={() => onSourceModeChange?.("drive")}
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg caption-3 transition-colors duration-200 ${
              sourceMode === "drive"
                ? "bg-white dark:bg-[#181818] text-zinc-950 dark:text-white shadow-sm"
                : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
            }`}
          >
            <GoogleLogo size={15} weight="bold" className="text-blue-600 dark:text-blue-400" />
            <span>Google Drive</span>
          </button>
        </div>

        {/* Supported formats badges */}
        <div className="flex flex-wrap items-center gap-1.5">
          {["PDF", "DOCX", "PNG / JPG Photo"].map((fmt) => (
            <span
              key={fmt}
              className="caption-5 px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-[#1F1F1F] border border-zinc-200 dark:border-[#272727] text-zinc-600 dark:text-zinc-300"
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
          transition={{ duration: 0.3, ease: BASE_EASE }}
          className={`relative overflow-hidden flex flex-col items-center justify-center border-2 border-dashed rounded-2xl p-8 cursor-pointer transition-colors text-center ${
            isDragging
              ? "border-blue-600 bg-blue-50/80 dark:bg-[#1F1F1F]"
              : "border-zinc-300 dark:border-[#272727] bg-zinc-50/80 dark:bg-[#1F1F1F]/60 hover:bg-zinc-100/70 dark:hover:bg-[#1F1F1F]"
          }`}
        >
          <div className="relative mb-3 flex items-center justify-center">
            <motion.div
              animate={isDragging ? { x: -14, rotate: -8 } : { x: -8, rotate: -4 }}
              transition={{ duration: 0.3, ease: BASE_EASE }}
              className="absolute w-12 h-14 rounded-xl bg-blue-100 dark:bg-[#272727] border border-blue-200 dark:border-[#313131]"
            />
            <motion.div
              animate={isDragging ? { x: 14, rotate: 8 } : { x: 8, rotate: 4 }}
              transition={{ duration: 0.3, ease: BASE_EASE }}
              className="absolute w-12 h-14 rounded-xl bg-emerald-100 dark:bg-[#272727] border border-emerald-200 dark:border-[#313131]"
            />
            <motion.div
              animate={isDragging ? { y: -4, scale: 1.06 } : { y: 0, scale: 1 }}
              transition={{ duration: 0.3, ease: BASE_EASE }}
              className="relative z-10 w-14 h-14 rounded-2xl bg-white dark:bg-[#181818] border border-zinc-200 dark:border-[#272727] shadow-sm flex items-center justify-center"
            >
              <CloudArrowUp size={28} weight="duotone" className="text-blue-600 dark:text-blue-400" />
            </motion.div>
          </div>

          <span className="title-3 text-zinc-950 dark:text-white">
            {isDragging ? "Drop your resume here" : "Upload your CV or resume"}
          </span>
          <span className="caption-4 text-zinc-500 dark:text-zinc-400 mt-1">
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
        <div className="rounded-2xl border border-zinc-200 dark:border-[#272727] bg-zinc-50 dark:bg-[#1F1F1F] p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="title-4 text-zinc-950 dark:text-white">
                Import from Google Drive
              </p>
              <p className="caption-5 text-zinc-500 dark:text-zinc-400">
                Paste a shared Google Drive file link or Google Doc URL (set access to Anyone with the link)
              </p>
            </div>
            <a
              href="https://drive.google.com"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-[#181818] border border-zinc-200 dark:border-[#272727] caption-3 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-[#272727]"
            >
              <span>Open Google Drive</span>
              <ArrowSquareOut size={14} />
            </a>
          </div>

          <div className="relative">
            <LinkSimple size={16} className="text-zinc-400 absolute left-3 top-3" />
            <input
              type="url"
              placeholder="https://drive.google.com/file/d/..."
              value={driveUrl}
              onChange={(e) => {
                onFileSelect(null);
                onDriveUrlChange?.(e.target.value);
              }}
              className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-white dark:bg-[#181818] border border-zinc-200 dark:border-[#272727] body-6"
            />
          </div>
        </div>
      )}

      {/* Selected Device File Pill */}
      <AnimatePresence>
        {sourceMode === "device" && file && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className={`flex items-center justify-between gap-3 px-4 py-3 rounded-xl border text-sm ${
              isTooLarge
                ? "bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-800 text-red-700 dark:text-red-300"
                : "bg-white dark:bg-[#1F1F1F] border-zinc-200 dark:border-[#272727]"
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              {thumbUrl ? (
                <img
                  src={thumbUrl}
                  alt="Resume photo preview"
                  className="w-10 h-10 rounded-lg object-cover border border-zinc-200 dark:border-[#272727] shrink-0"
                />
              ) : (
                <div
                  className={`p-2 rounded-lg shrink-0 ${
                    isTooLarge
                      ? "bg-red-100 dark:bg-red-900/50 text-red-600"
                      : "bg-blue-50 dark:bg-[#181818] text-blue-600 dark:text-blue-400"
                  }`}
                >
                  {isImage ? <ImageIcon size={18} /> : <FileText size={18} />}
                </div>
              )}

              <div className="min-w-0">
                <p className="title-4 truncate">{file.name}</p>
                <p className="caption-5 opacity-80 flex items-center gap-1.5">
                  <span>{fileSizeLabel}</span>
                  <span>·</span>
                  {isTooLarge ? (
                    <span className="inline-flex items-center gap-1 font-medium">
                      <Warning size={14} />
                      Exceeds 5MB limit
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium">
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
              className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-[#272727] transition-colors"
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
