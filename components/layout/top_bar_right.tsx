"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

function slot_box(label: string, children?: React.ReactNode) {
  const empty = !children;
  return (
    <div
      className={`top_bar__slot ${empty ? "top_bar__slot--empty" : ""}`}
      aria-label={label}
    >
      {children}
    </div>
  );
}
function UserIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path
        fill="currentColor"
        d="M12 12a4.2 4.2 0 1 0-4.2-4.2A4.2 4.2 0 0 0 12 12Zm0 2c-4.2 0-7.5 2.2-7.5 5v1h15v-1c0-2.8-3.3-5-7.5-5Z"
      />
    </svg>
  );
}

function initials(firstName?: string | null, lastName?: string | null) {
  const a = (firstName?.trim()?.[0] ?? "").toUpperCase();
  const b = (lastName?.trim()?.[0] ?? "").toUpperCase();
  return (a + b) || "U";
}

type Me = {
  user: null | {
    id: string;
    email: string;
    firstName?: string | null;
    lastName?: string | null;
    avatarUrl?: string | null;
  };
};

export default function TopBarRight({
  onProfileClick,
}: {
  onProfileClick: () => void; // öffnet Login Dialog
}) {
  const router = useRouter();
  const [me, setMe] = useState<Me["user"]>(null);

  const isLoggedIn = !!me;

  const userInitials = useMemo(() => {
    if (!me) return "U";
    return initials(me.firstName, me.lastName);
  }, [me]);

  async function refreshMe() {
    try {
      const r = await fetch("/api/auth/me", { cache: "no-store" });
      const data: Me = await r.json();
      setMe(data?.user ?? null);
    } catch {
      setMe(null);
    }
  }

  useEffect(() => {
    let alive = true;

    // initial load
    refreshMe();

    // listen for auth changes
    const onAuthChanged = () => {
      if (!alive) return;
      refreshMe();
    };

    window.addEventListener("auth-changed", onAuthChanged);

    return () => {
      alive = false;
      window.removeEventListener("auth-changed", onAuthChanged);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleProfileClick() {
    if (isLoggedIn) {
      router.push("/profile");
      return;
    }
    onProfileClick();
  }

  const aria = isLoggedIn ? "Profil öffnen" : "Login öffnen";

  return (
    <div className="top_bar__right">
      {slot_box(
        "profile_slot",
        <button
          type="button"
          className="top_bar__iconBtn"
          onClick={handleProfileClick}
          aria-label={aria}
          title={aria}
        >
          {isLoggedIn ? (
            me?.avatarUrl ? (
              <img
                src={me.avatarUrl}
                alt=""
                width={28}
                height={28}
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 999,
                  objectFit: "cover",
                  display: "block",
                }}
              />
            ) : (
              <span
                aria-hidden="true"
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 999,
                  display: "grid",
                  placeItems: "center",
                  fontWeight: 800,
                  fontSize: 12,
                  lineHeight: 1,
                  border: "1px solid rgba(255,255,255,0.35)",
                }}
              >
                {userInitials}
              </span>
            )
          ) : (
            <UserIcon />
          )}
        </button>
      )}

      {slot_box("search_slot")}
      {slot_box("language_slot")}
    </div>
  );
}
