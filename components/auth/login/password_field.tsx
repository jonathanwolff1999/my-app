"use client";

import { useState } from "react";

function EyeIcon() {
  return (
    <svg viewBox="0 0 24 24" className="ld__eye" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.01 9.963 7.183.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.01-9.964-7.178z"
      />
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  );
}

function EyeOffIcon() {
  return (
    <svg viewBox="0 0 24 24" className="ld__eye" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3.98 8.223C2.734 9.602 1.797 11.187 1.5 12c1.39 4.172 5.325 7.182 9.964 7.182 1.88 0 3.653-.497 5.186-1.357M6.228 6.228A9.956 9.956 0 0112 4.5c4.638 0 8.573 3.01 9.963 7.183-.48 1.438-1.305 2.78-2.387 3.93M6.228 6.228L3 3m3.228 3.228L9.88 9.88m9.892 9.892L21 21m-3.228-3.228L14.12 14.12"
      />
    </svg>
  );
}

export default function PasswordField({
  value,
  onChange,
  isValid,
}: {
  value: string;
  onChange: (v: string) => void;
  isValid: boolean;
}) {
  const [show, setShow] = useState(false);

  return (
    <div className="ld__pw">
      <input
        className={`ld__input ld__pwInput ${value.length === 0 ? "" : isValid ? "isOk" : "isError"}`}
        type={show ? "text" : "password"}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Passwort"
      />
      <button
        type="button"
        className="ld__pwToggle"
        onClick={() => setShow((s) => !s)}
        aria-label={show ? "Passwort verbergen" : "Passwort anzeigen"}
      >
        {show ? <EyeOffIcon /> : <EyeIcon />}
      </button>
    </div>
  );
}
