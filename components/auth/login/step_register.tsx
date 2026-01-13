import PasswordField from "./password_field";

export default function StepRegister(props: {
  email: string;
  firstName: string;
  lastName: string;
  birthDate: string;
  password: string;
  newsletter: boolean;
  pwChecks: { min8: boolean; upper: boolean; number: boolean; special: boolean };
  isPasswordValid: boolean;
  setFirstName: (v: string) => void;
  setLastName: (v: string) => void;
  setBirthDate: (v: string) => void;
  setPassword: (v: string) => void;
  setNewsletter: (v: boolean) => void;
  onBack: () => void;
  onSubmit: (e: React.FormEvent) => void;
  onGoLogin: () => void;
}) {
  const {
    email,
    firstName,
    lastName,
    birthDate,
    password,
    newsletter,
    pwChecks,
    isPasswordValid,
    setFirstName,
    setLastName,
    setBirthDate,
    setPassword,
    setNewsletter,
    onBack,
    onSubmit,
    onGoLogin,
  } = props;

  return (
    <div className="ld__body">
      <button className="ld__backBtn" type="button" onClick={onBack}>
        ← zurück
      </button>

      <div className="ld__scroll">
        <form className="ld__form" onSubmit={onSubmit}>
          <div className="ld__block">
            <div className="ld__label">Amtlicher Name</div>
            <div className="ld__stack">
              <input
                className="ld__input"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="Vorname laut Ausweisdokument"
              />
              <input
                className="ld__input"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="Nachname laut Ausweisdokument"
              />
            </div>
          </div>

          <div className="ld__block">
            <div className="ld__label">Geburtsdatum</div>
            <input
              className="ld__input"
              type="date"
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
            />
          </div>

          <div className="ld__block">
            <div className="ld__label">E-Mail</div>
            <div className="ld__pill">{email}</div>
          </div>

          <div className="ld__block">
            <div className="ld__label">Passwort</div>
            <PasswordField value={password} onChange={setPassword} isValid={isPasswordValid} />

            <div className="ld__rules">
              <div className="ld__rulesTitle">Passwort-Anforderungen</div>
              <ul className="ld__rulesList">
                <li className={pwChecks.min8 ? "ok" : ""}>• Mindestens 8 Zeichen</li>
                <li className={pwChecks.upper ? "ok" : ""}>• 1 Großbuchstabe</li>
                <li className={pwChecks.number ? "ok" : ""}>• 1 Zahl</li>
                <li className={pwChecks.special ? "ok" : ""}>• 1 Sonderzeichen</li>
              </ul>
            </div>
          </div>

          <label className="ld__checkbox">
            <input
              type="checkbox"
              checked={newsletter}
              onChange={(e) => setNewsletter(e.target.checked)}
            />
            <span>
              Ich möchte den Newsletter erhalten (z. B. Angebote, Updates und Tipps).
            </span>
          </label>

          <button className="ld__primaryBtn" type="submit">
            Zustimmen und fortfahren
          </button>

          <button className="ld__linkBtn" type="button" onClick={onGoLogin}>
            Schon einen Account? <span>Einloggen</span>
          </button>
        </form>
      </div>
    </div>
  );
}
