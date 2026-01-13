"use client";

import "./footer.css";

const legal = [
  { label: "Impressum", href: "/impressum" },
  { label: "Datenschutz", href: "/datenschutz" },
  { label: "Hinweise", href: "/hinweise" },
];

const socials = [
  { label: "Instagram.com", href: "https://instagram.com", key: "instagram" },
  { label: "X.com", href: "https://x.com", key: "x" },
  { label: "TikTok.com", href: "https://tiktok.com", key: "tiktok" },
];

function SocialIcon({ type }: { type: string }) {
  switch (type) {
    case "instagram":
      return (
        <svg viewBox="0 0 24 24" className="footer__icon" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="5" ry="5" fill="none" stroke="currentColor" strokeWidth="2" />
          <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="2" />
          <circle cx="17.5" cy="6.5" r="1.2" fill="currentColor" />
        </svg>
      );

    case "x":
      return (
        <svg viewBox="0 0 24 24" className="footer__icon" aria-hidden="true">
          <path
            fill="currentColor"
            d="M18.8 2h2.9l-6.4 7.3L22 22h-6.6l-5.1-6.6L4.3 22H1.4l6.9-7.9L2 2h6.7l4.6 6.1L18.8 2z"
          />
        </svg>
      );

    case "tiktok":
      return (
        <svg viewBox="0 0 24 24" className="footer__icon" aria-hidden="true">
          <path
            fill="currentColor"
            d="M14 3c.6 2.3 2.2 4 4.5 4.5V11c-1.7 0-3.3-.5-4.5-1.4V16a5 5 0 1 1-5-5c.3 0 .7 0 1 .1v3.1a2 2 0 1 0 2 2V3h2z"
          />
        </svg>
      );

    default:
      return null;
  }
}

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer__inner">
        <nav className="footer__legal" aria-label="Rechtliches">
          {legal.map((l) => (
            <a key={l.href} className="footer__link" href={l.href}>
              {l.label}
            </a>
          ))}
        </nav>

        <div className="footer__social" aria-label="Social Links">
          {socials.map((s) => (
            <a
              key={s.key}
              className="footer__socialBtn"
              href={s.href}
              target="_blank"
              rel="noreferrer"
              aria-label={s.label}
              title={s.label}
            >
              <SocialIcon type={s.key} />
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}
