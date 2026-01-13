export default function AuthHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="ld__header">
      <h1 className="ld__title">{title}</h1>
      <p className="ld__subtitle">{subtitle}</p>
    </div>
  );
}