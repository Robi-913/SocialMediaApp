"use client";

import { useState } from "react";
import Link from "next/link";
import Button from "../components/Button";

export default function RegisterPage() {
  const [form, setForm] = useState({
    username: "",
    firstName: "",
    lastName: "",
    email: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: form.username,
          email: form.email,
          password: form.password,
          firstName: form.firstName,
          lastName: form.lastName,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Registration failed");
      localStorage.setItem("token", data.accessToken);
      localStorage.setItem("user", JSON.stringify(data.user));
      window.location.href = "/home";
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col ">
      <div className="flex-1 flex flex-col items-center justify-center px-10 py-16">
        <div className="w-full max-w-[400px] flex flex-col gap-8 items-center">
          {/* Logo */}
          <Link href="/">
            <img src="/assets/Logo.svg" alt="Bubble" className="h-8" />
          </Link>

          {/* Title */}
          <h1
            style={{
              fontFamily: "var(--font-display)",
              fontWeight: 700,
              fontSize: "2.5rem",
              lineHeight: 1.1,
              letterSpacing: "-0.015em",
            }}
          >
            create your bubble
          </h1>

          {/* Form */}
          <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-[20px] w-full"
          >
            <Field
              label="Username"
              name="username"
              type="text"
              value={form.username}
              onChange={handleChange}
              autoComplete="username"
            />
            <Field
              label="First Name"
              name="firstName"
              type="text"
              value={form.firstName}
              onChange={handleChange}
              autoComplete="given-name"
            />
            <Field
              label="Last Name"
              name="lastName"
              type="text"
              value={form.lastName}
              onChange={handleChange}
              autoComplete="family-name"
            />
            <Field
              label="Email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              autoComplete="email"
            />
            <Field
              label="Password"
              name="password"
              type={showPassword ? "text" : "password"}
              value={form.password}
              onChange={handleChange}
              autoComplete="new-password"
              rightElement={
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="text-[var(--color-text-faint)] hover:text-[var(--color-text-muted)] transition-colors"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff /> : <EyeOn />}
                </button>
              }
            />

            {error && <p className="text-sm text-red-400">{error}</p>}

            <div className="mt-[10px]">
              <Button
                variant="primary"
                size="md"
                type="submit"
                disabled={loading}
                className="w-full"
              >
                {loading ? "Signing up..." : "Sign up"}
              </Button>
            </div>
          </form>

          <p
            className="text-sm text-[var(--color-text-muted)]"
            style={{ fontFamily: "var(--font-body)" }}
          >
            Already have an account?{" "}
            <Link
              href="/login"
              className="text-black/80 hover:underline font-medium"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>

      <footer
        className="text-center pb-2 text-sm text-[var(--color-text-faint)]"
        style={{ fontFamily: "var(--font-body)" }}
      >
        ©2026 bubble
      </footer>
    </div>
  );
}

interface FieldProps {
  label: string;
  name: string;
  type: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  autoComplete?: string;
  rightElement?: React.ReactNode;
}

function Field({
  label,
  name,
  type,
  value,
  onChange,
  autoComplete,
  rightElement,
}: FieldProps) {
  return (
    <div className="flex flex-col gap-[6px]">
      <label
        htmlFor={name}
        className="text-sm text-[var(--color-text-muted)]"
        style={{ fontFamily: "var(--font-body)" }}
      >
        {label}
      </label>
      <div className="relative">
        <input
          id={name}
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          autoComplete={autoComplete}
          required
          className="w-full px-[16px] py-[10px] rounded-[5px] border border-[rgba(35,35,35,0.15)] bg-transparent outline-none text-[var(--color-text)] text-[16px] transition-all duration-200 focus:border-[var(--color-periwinkle)] focus:ring-2 focus:ring-[rgba(199,202,235,0.3)]"
          style={{ fontFamily: "var(--font-body)" }}
        />
        {rightElement && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            {rightElement}
          </div>
        )}
      </div>
    </div>
  );
}

function EyeOn() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}
function EyeOff() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  );
}
