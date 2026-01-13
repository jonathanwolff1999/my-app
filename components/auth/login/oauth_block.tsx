export default function OAuthBlock({
  onGoogle,
  onApple,
}: {
  onGoogle: () => void;
  onApple: () => void;
}) {
  return (
    <div className="ld__oauth">
      <button type="button" className="ld__oauthBtn" onClick={onGoogle}>
        <span className="ld__oauthIcon">G</span>
        Mit Google fortfahren
      </button>

      <button type="button" className="ld__oauthBtn" onClick={onApple}>
        <span className="ld__oauthIcon"></span>
        Mit Apple fortfahren
      </button>
    </div>
  );
}
