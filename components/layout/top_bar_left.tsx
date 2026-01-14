"use client";

import { useRouter } from "next/navigation";

export default function TopBarLeft() {
  const router = useRouter();

  function goHome() {
    router.push("/");
  }

  return (
    <div
      className="top_bar__left"
      onClick={goHome}
      role="button"
      aria-label="Zur Startseite"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") goHome();
      }}
      style={{ cursor: "pointer" }}
    >
      <div className="top_bar__logo" aria-hidden="true" />
      <span className="top_bar__brand">mywebap</span>
    </div>
  );
}
