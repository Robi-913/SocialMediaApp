"use client";

import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import Button from "./Button";

interface CreatePostPayload {
  content: string;
  mediaUrl?: string;
}

interface CreatePostModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit?: (payload: CreatePostPayload) => Promise<void>;
  authorName: string;
  authorAvatar: string;
}

const MAX_CHARS = 1000;

export default function CreatePostModal({
  isOpen,
  onClose,
  onSubmit,
  authorName,
  authorAvatar,
}: CreatePostModalProps) {
  const [content, setContent] = useState("");
  const [mediaUrl, setMediaUrl] = useState<string | null>(null);
  const [mediaPreview, setMediaPreview] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const charsLeft = MAX_CHARS - content.length;
  const canSubmit = content.trim().length > 0 && !isSubmitting;

  const handleClose = () => {
    if (isSubmitting) return;
    setContent("");
    setMediaUrl(null);
    setMediaPreview(null);
    setError(null);
    onClose();
  };

  // Auto-resize textarea
  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    if (e.target.value.length > MAX_CHARS) return;
    setContent(e.target.value);
    e.target.style.height = "auto";
    e.target.style.height = `${e.target.scrollHeight}px`;
  };

  const handleImagePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError("Imaginea trebuie să fie mai mică de 5MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      const result = ev.target?.result as string;
      setMediaPreview(result);
      // Backend-ul nu suportă upload de fișiere încă (dacă trimitem base64 pică validarea @Size)
      // Folosim un mock URL pentru moment până implementăm MinIO/S3
      setMediaUrl("https://picsum.photos/seed/post/600/400");
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = () => {
    setMediaUrl(null);
    setMediaPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmit = async () => {
    if (!canSubmit) return;
    setIsSubmitting(true);
    setError(null);
    try {
      const payload: CreatePostPayload = {
        content: content.trim(),
        ...(mediaUrl ? { mediaUrl } : {}),
      };
      // TODO: swap mock cu real → POST /posts
      await onSubmit?.(payload);
      handleClose();
    } catch {
      setError("A apărut o eroare. Încearcă din nou.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={handleClose}
            className="fixed inset-0 z-50"
            style={{
              backgroundColor: "rgba(199, 202, 235, 0.2)",
              backdropFilter: "blur(16px)",
              WebkitBackdropFilter: "blur(16px)",
            }}
          />

          {/* Modal */}
          <motion.div
            key="modal"
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-50 flex items-center justify-center p-6 pointer-events-none"
          >
            <div className="glass-card pointer-events-auto w-full max-w-xl flex flex-col overflow-hidden">
              {/* Header */}
              <div className="flex items-center justify-between px-6 pt-5 pb-4 flex-shrink-0">
                <h2
                  className="text-base font-semibold text-[var(--color-text)]"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  Post nou
                </h2>
                <motion.button
                  onClick={handleClose}
                  whileHover={{ backgroundColor: "rgba(35,35,35,0.07)" }}
                  whileTap={{ scale: 0.92 }}
                  className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--color-text-muted)]"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeLinecap="round"
                  >
                    <path d="M18 6L6 18M6 6l12 12" />
                  </svg>
                </motion.button>
              </div>

              <div className="h-px mx-6 bg-gradient-to-r from-transparent via-[var(--color-periwinkle)]/40 to-transparent flex-shrink-0" />

              {/* Author row */}
              <div className="flex items-center gap-3 px-6 pt-4 flex-shrink-0">
                <div
                  className="rounded-full p-[2px] flex-shrink-0"
                  style={{ background: "var(--border-gradient)" }}
                >
                  <div
                    className="rounded-full overflow-hidden bg-[var(--color-bg)]"
                    style={{ width: 38, height: 38 }}
                  >
                    <Image
                      src={authorAvatar}
                      alt={authorName}
                      width={38}
                      height={38}
                      className="object-cover w-full h-full"
                      unoptimized
                    />
                  </div>
                </div>
                <span
                  className="font-semibold text-sm text-[var(--color-text)]"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {authorName}
                </span>
              </div>

              {/* Textarea */}
              <div className="px-6 pt-3 pb-2 flex-shrink-0">
                <textarea
                  ref={textareaRef}
                  value={content}
                  onChange={handleContentChange}
                  placeholder="Description..."
                  rows={3}
                  className="w-full bg-transparent resize-none outline-none text-[var(--color-text)] placeholder:text-[var(--color-text-faint)] leading-relaxed"
                  style={{
                    fontFamily: "var(--font-body)",
                    fontSize: "0.9375rem",
                    minHeight: "80px",
                    maxHeight: "240px",
                    overflowY: "auto",
                  }}
                  autoFocus
                />
              </div>

              {/* Image preview */}
              <AnimatePresence>
                {mediaPreview && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="px-6 pb-3 flex-shrink-0"
                  >
                    <div className="relative rounded-xl overflow-hidden">
                      <Image
                        src={mediaPreview}
                        alt="Preview"
                        width={600}
                        height={400}
                        className="w-full h-auto object-contain max-h-56"
                        unoptimized
                      />
                      <motion.button
                        onClick={handleRemoveImage}
                        whileHover={{ scale: 1.08 }}
                        whileTap={{ scale: 0.92 }}
                        className="absolute top-2 right-2 w-7 h-7 rounded-full flex items-center justify-center"
                        style={{ background: "rgba(35,35,35,0.7)" }}
                      >
                        <svg
                          viewBox="0 0 24 24"
                          className="w-3.5 h-3.5 text-white"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={2.5}
                          strokeLinecap="round"
                        >
                          <path d="M18 6L6 18M6 6l12 12" />
                        </svg>
                      </motion.button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Error */}
              <AnimatePresence>
                {error && (
                  <motion.p
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="px-6 pb-2 text-xs text-red-400"
                    style={{ fontFamily: "var(--font-body)" }}
                  >
                    {error}
                  </motion.p>
                )}
              </AnimatePresence>

              <div className="h-px mx-6 bg-gradient-to-r from-transparent via-[var(--color-periwinkle)]/40 to-transparent flex-shrink-0" />

              {/* Footer */}
              <div className="flex items-center justify-between px-6 py-4 flex-shrink-0">
                {/* Image attach */}
                <div className="flex items-center gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={handleImagePick}
                  />
                  <motion.button
                    onClick={() => fileInputRef.current?.click()}
                    whileHover={{ backgroundColor: "rgba(199,202,235,0.25)" }}
                    whileTap={{ scale: 0.92 }}
                    className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--color-text-muted)]"
                    title="Adaugă imagine"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.8}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <rect x="3" y="3" width="18" height="18" rx="2" />
                      <circle cx="8.5" cy="8.5" r="1.5" />
                      <path d="M21 15l-5-5L5 21" />
                    </svg>
                  </motion.button>

                  {/* Char counter */}
                  <span
                    className="text-xs tabular-nums"
                    style={{
                      fontFamily: "var(--font-body)",
                      color:
                        charsLeft < 50
                          ? charsLeft < 20
                            ? "#f87171"
                            : "#fb923c"
                          : "var(--color-text-faint)",
                    }}
                  >
                    {charsLeft}
                  </span>
                </div>

                {/* Submit */}
                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleSubmit}
                  disabled={!canSubmit}
                >
                  {isSubmitting ? "Posting..." : "Post"}
                </Button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
