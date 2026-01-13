import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { cookies } from "next/headers";
import {
  hashPassword,
  newSessionToken,
  sha256Base64Url,
} from "@/lib/security";

const SESSION_COOKIE = "session";
const SESSION_DAYS = 14;

function isEmail(s: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
}

function strongPassword(pw: string) {
  return (
    pw.length >= 8 &&
    /[A-Z]/.test(pw) &&
    /\d/.test(pw) &&
    /[^A-Za-z0-9]/.test(pw)
  );
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));

    const email = String(body.email ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");
    const firstName = String(body.firstName ?? "").trim();
    const lastName = String(body.lastName ?? "").trim();
    const birthDate = String(body.birthDate ?? "").trim(); // "YYYY-MM-DD"
    const newsletter = Boolean(body.newsletter ?? false);
const res = await fetch("/api/auth/register", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ email, password, firstName, lastName, birthDate, newsletter }),
});
const data = await res.json();

if (!res.ok) {
  alert(data.error || "Fehler");
  return;
}

if (data.next === "login") {
  // UI: "Account existiert schon – bitte einloggen"
  // z.B. setStep("login") oder openLoginDialog()
  return;
}

// data.next === "created" -> eingeloggt, close dialog + refresh

    // basic validation
    if (!email || !isEmail(email)) {
      return NextResponse.json(
        { ok: false, error: "Bitte gib eine gültige E-Mail an." },
        { status: 400 }
      );
    }

    if (!firstName || !lastName || !birthDate) {
      return NextResponse.json(
        { ok: false, error: "Bitte fülle alle Pflichtfelder aus." },
        { status: 400 }
      );
    }

    const bd = new Date(birthDate);
    if (Number.isNaN(bd.getTime())) {
      return NextResponse.json(
        { ok: false, error: "Bitte gib ein gültiges Geburtsdatum an." },
        { status: 400 }
      );
    }

    // optional 18+ check:
    const now = new Date();
    const age =
      now.getFullYear() -
      bd.getFullYear() -
      (now < new Date(now.getFullYear(), bd.getMonth(), bd.getDate()) ? 1 : 0);

    if (age < 18) {
      return NextResponse.json(
        { ok: false, error: "Du musst mindestens 18 Jahre alt sein." },
        { status: 400 }
      );
    }

    if (!strongPassword(password)) {
      return NextResponse.json(
        { ok: false, error: "Passwort erfüllt die Anforderungen nicht." },
        { status: 400 }
      );
    }

    // exists?
    const existing = await prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });

    // WICHTIG: kein 409/404 o.ä. => weniger enumeration
    if (existing) {
      return NextResponse.json({ ok: true, next: "login" });
    }

    const passwordHash = await hashPassword(password);

    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        firstName,
        lastName,
        birthDate: bd,
        newsletter,
      },
      select: { id: true },
    });

    // Auto-login (Session erstellen)
    const token = newSessionToken();
    const tokenHash = sha256Base64Url(token);
    const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);

    await prisma.session.create({
      data: { tokenHash, userId: user.id, expiresAt },
    });

    const store = await cookies();
    store.set(SESSION_COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      expires: expiresAt,
    });

    // Altlast entfernen (falls noch gesetzt)
    store.set("userId", "", { path: "/", expires: new Date(0) });

    return NextResponse.json({ ok: true, next: "created" });
  } catch (err) {
    console.error("POST /api/auth/register failed:", err);
    return NextResponse.json(
      { ok: false, error: "Serverfehler." },
      { status: 500 }
    );
  }
  
}
