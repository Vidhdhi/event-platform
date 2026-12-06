"use client";

import { useId, useState } from "react";

export default function PasswordField({
  label = "Password",
  value,
  onChange,
  minLength,
  autoComplete = "current-password",
}: {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  minLength?: number;
  autoComplete?: string;
}) {
  const [show, setShow] = useState(false);
  const id = useId();

  return (
    <div>
      <label className="label" htmlFor={id}>{label}</label>
      <div className="relative">
        <input
          id={id}
          type={show ? "text" : "password"}
          required
          minLength={minLength}
          autoComplete={autoComplete}
          className="input pr-16"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          aria-label={show ? "Hide password" : "Show password"}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-violet-700"
        >
          {show ? "Hide" : "Show"}
        </button>
      </div>
    </div>
  );
}
