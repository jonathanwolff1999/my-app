"use client";

import { useEffect, useMemo, useState } from "react";
import ModalShell from "./modal_shell";
import AuthHeader from "./auth_header";
import StepEmail from "./step_email";
import StepRegister from "./step_register";
import StepLogin from "./step_login"; 
import "./login_dialogue.css";

type Step = "email" | "login" | "register";

export default function LoginDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [step, setStep] = useState<Step>("email");

  // shared
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // email step
  const [emailTouched, setEmailTouched] = useState(false);
  const [checkingEmail, setCheckingEmail] = useState(false);

  // register step
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [newsletter, setNewsletter] = useState(false);

  // reset on close
  useEffect(() => {
    if (open) return;
    setStep("email");
    setEmail("");
    setPassword("");
    setEmailTouched(false);
    setCheckingEmail(false);
    setFirstName("");
    setLastName("");
    setBirthDate("");
    setNewsletter(false);
  }, [open]);

  /* -------------------- validation -------------------- */

  const emailError =
    emailTouched && !email.trim()
      ? "E-Mail-Adresse muss angegeben werden."
      : "";

  const pwChecks = useMemo(
    () => ({
      min8: password.length >= 8,
      upper: /[A-Z]/.test(password),
      number: /\d/.test(password),
      special: /[^A-Za-z0-9]/.test(password),
    }),
    [password]
  );

  const isPasswordValid =
    pwChecks.min8 &&
    pwChecks.upper &&
    pwChecks.number &&
    pwChecks.special;

  /* -------------------- step handlers -------------------- */

  async function goNextFromEmail() {
    setEmailTouched(true);
    const e = email.trim().toLowerCase();
    if (!e) return;

    setCheckingEmail(true);
    try {
      const r = await fetch("/api/auth/check-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: e }),
      });

      const data = await r.json();
      setStep(data?.exists ? "login" : "register");
    } finally {
      setCheckingEmail(false);
    }
  }

  async function submitLogin(e: React.FormEvent) {
    e.preventDefault();

    const r = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: email.trim().toLowerCase(),
        password,
      }),
    });

    if (!r.ok) {
      alert("Login fehlgeschlagen");
      return;
    }

    window.dispatchEvent(new Event("auth-changed"));
    onClose();
  }

  async function submitRegister(e: React.FormEvent) {
    e.preventDefault();

    if (
      !email.trim() ||
      !firstName.trim() ||
      !lastName.trim() ||
      !birthDate.trim()
    ) {
      alert("Bitte fülle alle Pflichtfelder aus.");
      return;
    }

    if (!isPasswordValid) {
      alert("Bitte wähle ein sicheres Passwort.");
      return;
    }

    const r = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: email.trim().toLowerCase(),
        firstName,
        lastName,
        birthDate,
        password,
        newsletter,
      }),
    });

    if (!r.ok) {
      alert("Registrierung fehlgeschlagen");
      return;
    }

    window.dispatchEvent(new Event("auth-changed"));
    onClose();
  }

  if (!open) return null;

  /* -------------------- header text -------------------- */

  const title =
    step === "email"
      ? "Willkommen"
      : step === "login"
      ? "Anmelden"
      : "Account erstellen";

  const subtitle =
    step === "email"
      ? "Melde dich an, um fortzufahren"
      : step === "login"
      ? "Gib dein Passwort ein, um dich anzumelden"
      : "Bitte ergänze deine Daten, um fortzufahren";

  /* -------------------- render -------------------- */

  return (
    <ModalShell open={open} onClose={onClose}>
      <div className="ld__card">
        <button
          className="ld__close"
          type="button"
          onClick={onClose}
          aria-label="Popup schließen"
        >
          ✕
        </button>

        <AuthHeader title={title} subtitle={subtitle} />

        {step === "email" && (
<StepEmail
  email={email}
  setEmail={setEmail}
  setEmailTouched={setEmailTouched}
  emailError={emailError}
  onContinue={goNextFromEmail}
  onGoRegister={() => setStep("register")}
  loading={checkingEmail}
  onGoogle={() => alert("Google OAuth (todo)")}
  onApple={() => alert("Apple OAuth (todo)")}
/>
        )}

        {step === "login" && (
          <StepLogin
            email={email}
            password={password}
            setPassword={setPassword}
            onBack={() => setStep("email")}
            onSubmit={submitLogin}
          />
        )}

        {step === "register" && (
<StepRegister
  email={email}
  firstName={firstName}
  lastName={lastName}
  birthDate={birthDate}
  password={password}
  newsletter={newsletter}
  pwChecks={pwChecks}
  isPasswordValid={isPasswordValid}
  setFirstName={setFirstName}
  setLastName={setLastName}
  setBirthDate={setBirthDate}
  setPassword={setPassword}
  setNewsletter={setNewsletter}
  onBack={() => setStep("email")}
  onSubmit={submitRegister}
  onGoLogin={() => setStep("email")} 
/>

        )}
      </div>
    </ModalShell>
  );
}
