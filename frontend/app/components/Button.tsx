"use client";

import { motion } from "framer-motion";
import { ReactNode } from "react";

type ButtonVariant = "primary" | "secondary";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps {
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  onClick?: () => void;
  disabled?: boolean;
  type?: "button" | "submit" | "reset";
  className?: string;
}

const sizeStyles: Record<ButtonSize, string> = {
  sm: "px-[16px] py-[6px] text-[24px]",
  md: "px-[20px] py-[8px] text-[24px]",
  lg: "px-[28px] py-[12px] text-[28px]",
};

export default function Button({
  children,
  variant = "primary",
  size = "md",
  onClick,
  disabled = false,
  type = "button",
  className = "",
}: ButtonProps) {
  // Check if consumer wants full width
  const isFullWidth = className.includes("w-full");

  return (
    <>
      <style>{`
        @keyframes gradientShift {
          0%   { background-position: 0% 50%; }
          50%  { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }

        .btn-primary-text {
          background-image: linear-gradient(
            135deg,
            #C7CAEB 0%,
            #F3E3F3 25%,
            #F6C7FF 50%,
            #F1FFE8 75%,
            #C7CAEB 100%
          );
          background-size: 250% 250%;
          background-clip: text;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          animation: gradientShift 3s ease infinite;
        }

        .btn-primary-wrap {
          position: relative;
          border-radius: 5px;
          display: inline-flex;
        }
        .btn-primary-wrap.full-width {
          display: flex;
          width: 100%;
        }
        .btn-primary-wrap::before {
          content: "";
          position: absolute;
          inset: 0;
          border-radius: 5px;
          padding: 1.5px;
          background: linear-gradient(135deg, #DFFCD9, #F1FFE8, #F3E3F3, #C7CAEB, #F6C7FF);
          -webkit-mask:
            linear-gradient(#fff 0 0) content-box,
            linear-gradient(#fff 0 0);
          -webkit-mask-composite: xor;
          mask-composite: exclude;
          opacity: 0;
          transition: opacity 0.3s ease;
          pointer-events: none;
        }
        .btn-primary-wrap:hover::before {
          opacity: 1;
        }

        .btn-secondary-text {
          color: var(--color-black);
          font-weight: 500;
        }
        .btn-secondary-text:hover {
          opacity: 0.6;
        }
      `}</style>

      {variant === "primary" ? (
        <div className={`btn-primary-wrap${isFullWidth ? " full-width" : ""}`}>
          <motion.button
            type={type}
            onClick={onClick}
            disabled={disabled}
            whileTap={{ scale: 0.96 }}
            className={[
              "relative group overflow-hidden cursor-pointer select-none outline-none",
              "bg-[var(--color-black)]",
              "focus-visible:ring-2 focus-visible:ring-[var(--color-periwinkle)]",
              "transition-all duration-300 ease-out",
              "disabled:opacity-40 disabled:cursor-not-allowed",
              "rounded-[5px]",
              isFullWidth ? "w-full" : "",
              sizeStyles[size],
              className,
            ].join(" ")}
          >
            <span
              className="btn-primary-text"
              style={{
                fontFamily: "var(--font-body)",
                fontWeight: 500,
                fontSize: "24px",
              }}
            >
              {children}
            </span>
          </motion.button>
        </div>
      ) : (
        <motion.button
          type={type}
          onClick={onClick}
          disabled={disabled}
          whileTap={{ scale: 0.96 }}
          className={[
            "btn-secondary-text relative cursor-pointer select-none outline-none bg-transparent border-none",
            "focus-visible:underline",
            "transition-opacity duration-200",
            "disabled:opacity-40 disabled:cursor-not-allowed",
            sizeStyles[size],
            className,
          ].join(" ")}
          style={{ fontFamily: "var(--font-body)" }}
        >
          {children}
        </motion.button>
      )}
    </>
  );
}
