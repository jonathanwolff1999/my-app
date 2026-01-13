"use client";

import Image from "next/image";
import Link from "next/link";
import "./content_card.css";

export type ContentCardBadge = {
  label: string;
  tone?: "neutral" | "good" | "warn";
};

export type ContentCardProps = {
  id: string;

  title: string;
  subtitle?: string;

  imageSrc?: string;
  imageAlt?: string;

  destination?: string;
  startDate?: string; // ISO string
  endDate?: string; // ISO string

  adults?: number;
  children?: number;
  infants?: number;

  priceCents: number;
  currency?: string;

  badges?: ContentCardBadge[];

  href?: string; // falls du mal overriden willst
  onClick?: () => void; // optional, wenn du statt href button willst

  compact?: boolean;
};

function formatPrice(priceCents: number, currency = "EUR") {
  const value = priceCents / 100;
  return new Intl.NumberFormat("de-DE", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(value);
}

function formatDateRange(start?: string, end?: string) {
  if (!start || !end) return "";
  const s = new Date(start).toLocaleDateString("de-DE");
  const e = new Date(end).toLocaleDateString("de-DE");
  return `${s} – ${e}`;
}

export default function ContentCard(props: ContentCardProps) {
  const {
    id,
    title,
    subtitle,
    imageSrc,
    imageAlt = "",
    destination,
    startDate,
    endDate,
    adults,
    children,
    infants,
    priceCents,
    currency = "EUR",
    badges = [],
    onClick,
    // IMPORTANT: passt zu deiner Struktur app/offers/...
    href = `/offers/${id}`,
    compact = false,
  } = props;

  const metaLeft =
    startDate && endDate ? formatDateRange(startDate, endDate) : destination ?? "";

  const pax = [
    adults ? `${adults} Erw.` : null,
    children ? `${children} Kind` : null,
    infants ? `${infants} Baby` : null,
  ]
    .filter(Boolean)
    .join(" • ");

  const CardInner = (
    <>
      <div className="ccard__media">
        {imageSrc ? (
          <Image
            src={imageSrc}
            alt={imageAlt}
            fill
            sizes="(max-width: 768px) 100vw, 380px"
            className="ccard__img"
            draggable={false}
          />
        ) : (
          <div className="ccard__imgPlaceholder">
            <span className="ccard__imgIcon">✈</span>
          </div>
        )}

        {badges.length > 0 && (
          <div className="ccard__badges">
            {badges.slice(0, 3).map((b, i) => (
              <span
                key={`${b.label}-${i}`}
                className="ccard__badge"
                data-tone={b.tone ?? "neutral"}
              >
                {b.label}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="ccard__body">
        <div className="ccard__head">
          <div className="ccard__titleRow">
            <div className="ccard__title" title={title}>
              {title}
            </div>
            <span className="ccard__chev" aria-hidden="true">
              ›
            </span>
          </div>
          {subtitle && <div className="ccard__subtitle">{subtitle}</div>}
        </div>

        <div className="ccard__meta">
          <div className="ccard__metaLeft">{metaLeft}</div>
          <div className="ccard__metaRight">{pax}</div>
        </div>

        <div className="ccard__priceRow">
          <div className="ccard__price">{formatPrice(priceCents, currency)}</div>
          <div className="ccard__priceHint">pro Person</div>
        </div>
      </div>
    </>
  );

  const commonProps = {
    className: "ccard",
    "aria-label": title,
    draggable: false,
    onDragStart: (e: React.DragEvent) => e.preventDefault(),
    "data-compact": compact ? "true" : "false",
  } as const;

  // Wenn du explizit onClick nutzt (z.B. später für Modal),
  // rendern wir als button. In deinem Rail nutzt du aktuell href default.
  if (onClick && !href) {
    return (
      <button type="button" onClick={onClick} {...commonProps}>
        {CardInner}
      </button>
    );
  }

  return (
  <Link
    href={href}
    {...commonProps}
    onClick={(e) => {
      console.log("CARD CLICK", href);
    }}
  >
    {CardInner}
  </Link>

  );
}
