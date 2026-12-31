"use client";

import clsx from "clsx";
import { Eye, EyeOff } from "lucide-react";
import { forwardRef, useId, useState } from "react";
import type { InputHTMLAttributes, ReactNode } from "react";

/**
 * Field mengikuti Design System › Input
 * idle: border #E8E5EA · hover: border #B2B2B2 · focused: ring 4px #56008429
 * error: border #D00 · disabled: latar #F2EFF3
 */
export const fieldClasses =
  "flex w-full items-center gap-2 rounded-md border bg-surface px-[11px] py-[7px] shadow-xs transition-[border-color,box-shadow,background-color] duration-200 ease-out-soft";

export function fieldState(error?: boolean, disabled?: boolean) {
  if (disabled) return "border-outline bg-surface-container-high";
  if (error) {
    return "border-danger focus-within:shadow-[0_1px_2px_0_rgb(12_17_21/0.05),0_0_0_4px_#dd000029]";
  }
  return clsx(
    "border-outline hover:border-outline-strong",
    "focus-within:border-primary-container focus-within:shadow-[0_1px_2px_0_rgb(12_17_21/0.05),0_0_0_4px_#56008429]",
    "focus-within:hover:border-primary-container",
  );
}

type InputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "size"> & {
  label?: string;
  icon?: ReactNode;
  error?: string;
  hint?: string;
};

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, icon, error, hint, type = "text", className, id, disabled, ...rest },
  ref,
) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const messageId = `${inputId}-msg`;
  const isPassword = type === "password";
  const [visible, setVisible] = useState(false);
  const [typed, setTyped] = useState(Boolean(rest.defaultValue));
  const filled = rest.value !== undefined ? String(rest.value).length > 0 : typed;
  const { onChange, ...inputRest } = rest;

  return (
    <div className={clsx("flex w-full flex-col gap-2", className)}>
      {label && (
        <label
          htmlFor={inputId}
          className={clsx("text-[13px] leading-4 font-medium tracking-[0.1px]", disabled ? "text-ink-3" : "text-ink")}
        >
          {label}
        </label>
      )}
      <div className={clsx(fieldClasses, fieldState(!!error, disabled))}>
        <div className="flex h-7 min-w-0 flex-1 items-center gap-2">
          {icon && <span className="flex size-5 shrink-0 items-center justify-center text-ink-2">{icon}</span>}
          <input
            ref={ref}
            id={inputId}
            type={isPassword && visible ? "text" : type}
            disabled={disabled}
            aria-invalid={error ? true : undefined}
            aria-describedby={error || hint ? messageId : undefined}
            onChange={(e) => {
              setTyped(e.target.value.length > 0);
              onChange?.(e);
            }}
            className="h-full min-w-0 flex-1 bg-transparent text-sm tracking-[0.25px] text-ink caret-primary outline-none placeholder:text-ink-3 disabled:text-ink-3 focus-visible:outline-none"
            {...inputRest}
          />
          {isPassword && (
            <button
              type="button"
              onClick={() => setVisible((v) => !v)}
              aria-label={visible ? "Sembunyikan password" : "Tampilkan password"}
              aria-pressed={visible}
              className="flex size-6 shrink-0 items-center justify-center rounded-xs text-ink-2 transition-colors hover:text-ink"
            >
              {filled && !visible ? <EyeOff size={16} strokeWidth={1.5} /> : <Eye size={16} strokeWidth={1.5} />}
            </button>
          )}
        </div>
      </div>
      {(error || hint) && (
        <p id={messageId} className={clsx("text-[10px] leading-[13px]", error ? "text-danger" : "text-ink-2")}>
          {error ?? hint}
        </p>
      )}
    </div>
  );
});
