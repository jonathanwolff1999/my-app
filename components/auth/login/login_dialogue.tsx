"use client";

import { useEffect, useMemo, useState } from "react";
import ModalShell from "./modal_shell";
import AuthHeader from "./auth_header";
import StepEmail from "./step_email";
import StepRegister from "./step_register";
import "./login_dialogue.css";

type Step = "email" | "register";

export default function LoginDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [step, setStep] = useState<Step>("email");

  // Step email
  const [email, setEmail] = useState("");
  const [emailTouched, setEmailTouched] = useState(false);

  // Step register
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [birthDate, setBirthDate] = useState(""); // YYYY-MM-DD
  const [password, setPassword] = useState("");
  const [newsletter, setNewsletter] = useState(false);

  // Reset on close
  useEffect(() => {
    if (open) return;
    setStep("email");
    setEmail("");
    setEmailTouched(false);
    setFirstName("");
    setLastName("");
    setBirthDate("");
    setPassword("");
    setNewsletter(false);
  }, [open]);

  const emailError =
    emailTouched && !email.trim() ? "E-Mail-Adresse muss angegeben werden." : "";

  const pwChecks = useMemo(() => {
    return {
      min8: password.length >= 8,
      upper: /[A-Z]/.test(password),
      number: /\d/.test(password),
      special: /[^A-Za-z0-9]/.test(password),
    };
  }, [password]);

  const isPasswordValid =
    pwChecks.min8 && pwChecks.upper && pwChecks.number && pwChecks.special;

  function goNextFromEmail() {
    setEmailTouched(true);
    if (!email.trim()) return;
    // später: /api/auth/check-email → falls exists => login step, sonst register step
    setStep("register");
  }

  function submitRegister(e: React.FormEvent) {
    e.preventDefault();

    if (!email.trim() || !firstName.trim() || !lastName.trim() || !birthDate.trim()) {
      alert("Bitte fülle alle Pflichtfelder aus.");
      return;
    }
    if (!isPasswordValid) {
      alert("Bitte wähle ein sicheres Passwort (siehe Anforderungen).");
      return;
    }

    // später: POST /api/auth/register
    alert("Register (Dummy) ✅");
    onClose();
  }

  if (!open) return null;

  const title = step === "email" ? "Willkommen" : "Account erstellen";
  const subtitle =
    step === "email"
      ? "Melde dich an, um fortzufahren"
      : "Bitte ergänze deine Daten, um fortzufahren";

  return (
    <ModalShell open={open} onClose={onClose}>
      <div className="ld__card">
        <button className="ld__close" type="button" onClick={onClose} aria-label="Popup schließen">
          ✕
        </button>

        <AuthHeader title={title} subtitle={subtitle} />

        {step === "email" ? (
          <StepEmail
            email={email}
            setEmail={setEmail}
            emailTouched={emailTouched}
            setEmailTouched={setEmailTouched}
            emailError={emailError}
            onContinue={goNextFromEmail}
            onGoRegister={() => setStep("register")}
            // OAuth actions später
            onGoogle={() => alert("Google OAuth (todo)")}
            onApple={() => alert("Apple OAuth (todo)")}
          />
        ) : (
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
