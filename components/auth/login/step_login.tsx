"use client";

type Props = {
  email: string;
  password: string;
  setPassword: (v: string) => void;
  onBack: () => void;
  onSubmit: (e: React.FormEvent) => void;
};

export default function StepLogin({
  email,
  password,
  setPassword,
  onBack,
  onSubmit,
}: Props) {
  return (
    <form onSubmit={onSubmit} className="ld__body">
      {/* Back */}
      <div className="ld__backRow">
        <button
          type="button"
          className="ld__back"
          onClick={onBack}
        >
          ← zurück
        </button>
      </div>

      <div className="ld__scroll">
        {/* Email (read-only) */}
        <div className="ld__kv">
          <div className="ld__kvLabel">E-Mail-Adresse</div>
          <div className="ld__kvValue">{email}</div>
        </div>

        {/* Passwort */}
        <div className="ld__formWide">
          <div>
            <div className="ld__label">Passwort</div>
            <input
              type="password"
              className="ld__input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Passwort"
              autoFocus
            />
          </div>

          <button type="submit" className="ld__primaryBtn">
            Anmelden
          </button>
        </div>
      </div>
    </form>
  );
}
