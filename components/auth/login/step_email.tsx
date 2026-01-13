import OAuthBlock from "./oauth_block";
import SeparatorOr from "./separator_or";

export default function StepEmail(props: {
  email: string;
  setEmail: (v: string) => void;
  emailTouched: boolean;
  setEmailTouched: (v: boolean) => void;
  emailError: string;
  onContinue: () => void;
  onGoRegister: () => void;
  onGoogle: () => void;
  onApple: () => void;
}) {
  const {
    email,
    setEmail,
    emailTouched,
    setEmailTouched,
    emailError,
    onContinue,
    onGoRegister,
    onGoogle,
    onApple,
  } = props;

  return (
    <form
      className="ld__body"
      onSubmit={(e) => {
        e.preventDefault();
        onContinue();
      }}
    >
      {/* GRÜN: Email Input */}
      <div className="ld__block">
        <div className="ld__label">E-Mail-Adresse</div>
        <input
          className={`ld__input ${emailError ? "isError" : ""}`}
          type="email"
          value={email}
          placeholder="E-Mail-Adresse"
          onChange={(e) => setEmail(e.target.value)}
          onBlur={() => setEmailTouched(true)}
          aria-invalid={!!emailError}
        />
        {emailError && <div className="ld__error">{emailError}</div>}
      </div>

      <button className="ld__primaryBtn" type="submit">
        Weiter
      </button>

      {/* ROT: Separator */}
      <SeparatorOr />

      {/* GELB: OAuth Block */}
      <OAuthBlock onGoogle={onGoogle} onApple={onApple} />

      {/* BLAU: Footer */}
      <button className="ld__linkBtn" type="button" onClick={onGoRegister}>
        Noch keinen Account? <span>Hier einen erstellen</span>
      </button>
    </form>
  );
}
