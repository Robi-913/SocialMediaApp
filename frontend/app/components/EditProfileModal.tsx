"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import Button from "./Button";
import type { ProfileUser } from "./ProfileHero";

// ─── TYPES ────────────────────────────────────────────────────────────────────
// Matches PUT /users/me request body

interface EditProfilePayload {
  displayName?: string;
  bio?: string;
  avatarUrl?: string;
}

interface EditProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: ProfileUser;
  onSubmit?: (payload: EditProfilePayload) => Promise<void>;
}

// ─── INPUT FIELD ─────────────────────────────────────────────────────────────

function Field({
  label,
  children,
  hint,
}: {
  label: string;
  children: React.ReactNode;
  hint?: string;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label
        className="text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wide"
        style={{ fontFamily: "var(--font-body)" }}
      >
        {label}
      </label>
      {children}
      {hint && (
        <p
          className="text-xs text-[var(--color-text-faint)]"
          style={{ fontFamily: "var(--font-body)" }}
        >
          {hint}
        </p>
      )}
    </div>
  );
}

// ─── MAIN ─────────────────────────────────────────────────────────────────────

export default function EditProfileModal({
  isOpen,
  onClose,
  user,
  onSubmit,
}: EditProfileModalProps) {
  const [displayName, setDisplayName] = useState(user.displayName);
  const [bio, setBio] = useState(user.bio ?? "");
  const [avatarPreview, setAvatarPreview] = useState<string | null>(
    user.avatarUrl,
  );
  const [avatarUrl, setAvatarUrl] = useState<string | null>(user.avatarUrl);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync când userul se schimbă
  useEffect(() => {
    setDisplayName(user.displayName);
    setBio(user.bio ?? "");
    setAvatarPreview(user.avatarUrl);
    setAvatarUrl(user.avatarUrl);
  }, [user, isOpen]);

  const hasChanges =
    displayName.trim() !== user.displayName ||
    bio.trim() !== (user.bio ?? "") ||
    avatarUrl !== user.avatarUrl;

  const canSubmit =
    displayName.trim().length > 0 && hasChanges && !isSubmitting;

  const handleClose = () => {
    if (isSubmitting) return;
    setError(null);
    onClose();
  };

  const handleAvatarPick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError("Imaginea trebuie să fie mai mică de 5MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      const result = ev.target?.result as string;
      setAvatarPreview(result);
      // Backend-ul nu suportă upload de fișiere încă (dacă trimitem base64 pică validarea @Size)
      // Folosim un mock URL
      setAvatarUrl(`https://api.dicebear.com/7.x/avataaars/svg?seed=${Date.now()}`);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async () => {
    if (!canSubmit) return;
    if (displayName.trim().length > 50) {
      setError("Numele nu poate depăși 50 de caractere.");
      return;
    }
    if (bio.length > 300) {
      setError("Bio-ul nu poate depăși 300 de caractere.");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const payload: EditProfilePayload = {};
      if (displayName.trim() !== user.displayName)
        payload.displayName = displayName.trim();
      if (bio.trim() !== (user.bio ?? "")) payload.bio = bio.trim();
      if (avatarUrl !== user.avatarUrl && avatarUrl)
        payload.avatarUrl = avatarUrl;

      // TODO: swap cu real → PUT /users/me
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
            <div className="glass-card pointer-events-auto w-full max-w-lg flex flex-col overflow-hidden">
              {/* Header */}
              <div className="flex items-center justify-between px-6 pt-5 pb-4 flex-shrink-0">
                <h2
                  className="text-base font-semibold text-[var(--color-text)]"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  Editează profilul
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

              {/* Body */}
              <div className="px-6 py-5 flex flex-col gap-5 overflow-y-auto">
                {/* Avatar picker */}
                <Field label="Poză de profil">
                  <div className="flex items-center gap-4">
                    {/* Preview */}
                    <div
                      className="rounded-full p-[2px] flex-shrink-0"
                      style={{ background: "var(--border-gradient)" }}
                    >
                      <div
                        className="rounded-full overflow-hidden bg-[var(--color-bg)]"
                        style={{ width: 64, height: 64 }}
                      >
                        {avatarPreview ? (
                          <Image
                            src={avatarPreview}
                            alt="Avatar"
                            width={64}
                            height={64}
                            className="object-cover w-full h-full"
                            unoptimized
                          />
                        ) : (
                          <div
                            className="w-full h-full flex items-center justify-center"
                            style={{ background: "var(--gradient-radial)" }}
                          >
                            <span
                              className="text-2xl font-bold text-[var(--color-text)]"
                              style={{ fontFamily: "var(--font-display)" }}
                            >
                              {displayName.charAt(0).toUpperCase()}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col gap-2">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        onChange={handleAvatarPick}
                      />
                      <motion.button
                        onClick={() => fileInputRef.current?.click()}
                        whileHover={{
                          scale: 1.02,
                          backgroundColor: "rgba(35,35,35,0.06)",
                        }}
                        whileTap={{ scale: 0.97 }}
                        className="px-4 py-2 rounded-lg text-sm font-medium text-[var(--color-text)]"
                        style={{
                          border: "1.5px solid rgba(35,35,35,0.15)",
                          fontFamily: "var(--font-body)",
                        }}
                      >
                        Schimbă poza
                      </motion.button>
                      {avatarPreview && avatarPreview !== user.avatarUrl && (
                        <motion.button
                          onClick={() => {
                            setAvatarPreview(user.avatarUrl);
                            setAvatarUrl(user.avatarUrl);
                          }}
                          className="text-xs text-[var(--color-text-faint)] hover:text-[var(--color-text)] transition-colors"
                          style={{ fontFamily: "var(--font-body)" }}
                        >
                          Renunță la modificare
                        </motion.button>
                      )}
                    </div>
                  </div>
                </Field>

                {/* Display name */}
                <Field label="Nume afișat" hint="Maxim 50 de caractere.">
                  <div
                    className="flex items-center px-4 py-3 rounded-xl transition-all"
                    style={{
                      background: "rgba(255,255,255,0.6)",
                      border: "1.5px solid rgba(199,202,235,0.4)",
                    }}
                  >
                    <input
                      type="text"
                      value={displayName}
                      onChange={(e) => {
                        if (e.target.value.length <= 50)
                          setDisplayName(e.target.value);
                      }}
                      className="flex-1 bg-transparent outline-none text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-faint)]"
                      style={{ fontFamily: "var(--font-body)" }}
                      placeholder="Numele tău"
                    />
                    <span className="text-xs text-[var(--color-text-faint)] tabular-nums ml-2">
                      {50 - displayName.length}
                    </span>
                  </div>
                </Field>

                {/* Bio */}
                <Field label="Bio" hint="Maxim 300 de caractere.">
                  <div
                    className="px-4 py-3 rounded-xl transition-all"
                    style={{
                      background: "rgba(255,255,255,0.6)",
                      border: "1.5px solid rgba(199,202,235,0.4)",
                    }}
                  >
                    <textarea
                      value={bio}
                      onChange={(e) => {
                        if (e.target.value.length <= 300)
                          setBio(e.target.value);
                      }}
                      rows={3}
                      placeholder="Spune ceva despre tine..."
                      className="w-full bg-transparent resize-none outline-none text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-faint)] leading-relaxed"
                      style={{ fontFamily: "var(--font-body)" }}
                    />
                    <div className="flex justify-end mt-1">
                      <span
                        className="text-xs tabular-nums"
                        style={{
                          fontFamily: "var(--font-body)",
                          color:
                            300 - bio.length < 30
                              ? 300 - bio.length < 10
                                ? "#f87171"
                                : "#fb923c"
                              : "var(--color-text-faint)",
                        }}
                      >
                        {300 - bio.length}
                      </span>
                    </div>
                  </div>
                </Field>

                {/* Error */}
                <AnimatePresence>
                  {error && (
                    <motion.p
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="text-xs text-red-400"
                      style={{ fontFamily: "var(--font-body)" }}
                    >
                      {error}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>

              <div className="h-px mx-6 bg-gradient-to-r from-transparent via-[var(--color-periwinkle)]/40 to-transparent flex-shrink-0" />

              {/* Footer */}
              <div className="flex items-center justify-end gap-3 px-6 py-4 flex-shrink-0">
                <Button variant="secondary" size="sm" onClick={handleClose}>
                  Anulează
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleSubmit}
                  disabled={!canSubmit}
                >
                  {isSubmitting ? "Se salvează..." : "Salvează"}
                </Button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
