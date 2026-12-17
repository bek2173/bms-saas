"use client";

import { useState } from "react";
import { EyeIcon, EyeOffIcon } from "@/components/icons";
import { inputCls } from "@/components/ui";

export default function PasswordInput({
  name,
  required = false,
  minLength,
  placeholder,
  defaultValue,
  autoComplete,
  className = "",
  value,
  onValueChange,
}: {
  name: string;
  required?: boolean;
  minLength?: number;
  placeholder?: string;
  defaultValue?: string;
  autoComplete?: string;
  className?: string;
  /** Controlled mode: pass value + onValueChange to drive state. */
  value?: string;
  onValueChange?: (v: string) => void;
}) {
  const [show, setShow] = useState(false);
  const type = show ? "text" : "password";

  return (
    <span className={`relative block ${className}`}>
      <input
        name={name}
        type={type}
        required={required}
        minLength={minLength}
        placeholder={placeholder}
        defaultValue={defaultValue}
        value={value}
        onChange={
          onValueChange ? (e) => onValueChange(e.target.value) : undefined
        }
        autoComplete={autoComplete}
        className={`${inputCls} pr-10`}
      />
      <button
        type="button"
        onClick={() => setShow((v) => !v)}
        className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-taupe/70 transition-colors hover:bg-sand/70 hover:text-ink"
        aria-label={show ? "Hide password" : "Show password"}
        title={show ? "Hide password" : "Show password"}
      >
        {show ? <EyeOffIcon width={16} height={16} /> : <EyeIcon width={16} height={16} />}
      </button>
    </span>
  );
}
