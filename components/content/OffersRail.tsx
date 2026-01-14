"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import ContentCard, { ContentCardBadge } from "./content_card";
import "./offers_rail.css";

export type Offer = {
  id: string;
  title: string;
  subtitle: string | null;
  imageSrc: string | null;
  destination: string | null;
  startDate: string | null;
  endDate: string | null;
  adults: number | null;
  children: number | null;
  infants: number | null;
  priceCents: number;
  currency: string;
  badges: any; // Prisma Json
};

function SkeletonCard() {
  return (
    <div className="railSkel" aria-hidden="true">
      <div className="railSkel__img shimmer" />
      <div className="railSkel__body">
        <div className="railSkel__line shimmer" />
        <div className="railSkel__line railSkel__line--short shimmer" />
        <div className="railSkel__meta">
          <div className="railSkel__pill shimmer" />
          <div className="railSkel__pill railSkel__pill--short shimmer" />
        </div>
        <div className="railSkel__price shimmer" />
      </div>
    </div>
  );
}

type Props = {
  title?: string;
  subtitle?: string;

  /** Wenn du filtered results hast: hier rein */
  items?: Offer[];

  /** Wenn du extern lädst */
  loading?: boolean;

  /** Optional: falls du trotzdem intern fetchen willst (default bleibt /api/offers) */
  fetchUrl?: string;

  emptyText?: string;
  skeletonCount?: number;
};

export default function OffersRail({
  title = "Empfehlungen",
  subtitle = "Zieh nach rechts oder nutze die Pfeile",

  items,
  loading: loadingProp,
  fetchUrl = "/api/offers",

  emptyText = "Keine Offers gefunden.",
  skeletonCount = 8,
}: Props) {
  // internal fallback state (nur wenn items nicht als props kommen)
  const [internalOffers, setInternalOffers] = useState<Offer[]>([]);
  const [internalLoading, setInternalLoading] = useState(true);

  const offers = items ?? internalOffers;
  const loading = loadingProp ?? (items ? false : internalLoading);

  const scrollerRef = useRef<HTMLDivElement | null>(null);

  // Drag-to-scroll state (dein bestehender Code bleibt)
  const drag = useRef({
    isDown: false,
    moved: false,
    startX: 0,
    startY: 0,
    startScrollLeft: 0,
    pointerId: 0 as number | null,
  });

  // ✅ Nur fetchen, wenn keine items per props übergeben werden
  useEffect(() => {
    if (items) return;

    setInternalLoading(true);
    fetch(fetchUrl)
      .then((r) => r.json())
      .then((data) => setInternalOffers(Array.isArray(data) ? data : []))
      .finally(() => setInternalLoading(false));
  }, [fetchUrl, items]);

  const canScroll = useMemo(() => {
    const el = scrollerRef.current;
    if (!el) return false;
    return el.scrollWidth > el.clientWidth + 2;
  }, [offers, loading]);

  const [hasMoreRight, setHasMoreRight] = useState(false);

  function updateEdges() {
    const el = scrollerRef.current;
    if (!el) return;
    const maxScrollLeft = el.scrollWidth - el.clientWidth;
    setHasMoreRight(el.scrollLeft < maxScrollLeft - 2);
  }

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;

    updateEdges();
    const onScroll = () => updateEdges();

    el.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", updateEdges);

    return () => {
      el.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", updateEdges);
    };
  }, [offers.length, loading]);

  function getStepPx() {
    const el = scrollerRef.current;
    if (!el) return 320;
    return Math.max(260, Math.floor(el.clientWidth / 4));
  }

  function scrollByDir(dir: -1 | 1) {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * getStepPx() * 2, behavior: "smooth" });
  }

  const DRAG_THRESHOLD = 8;

  function onPointerDownCapture(e: React.PointerEvent) {
    const el = scrollerRef.current;
    if (!el) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;

    drag.current.isDown = true;
    drag.current.moved = false;
    drag.current.startX = e.clientX;
    drag.current.startY = e.clientY;
    drag.current.startScrollLeft = el.scrollLeft;
    drag.current.pointerId = e.pointerId;
  }

  function onPointerMoveCapture(e: React.PointerEvent) {
    const el = scrollerRef.current;
    if (!el) return;
    if (!drag.current.isDown) return;

    const dx = e.clientX - drag.current.startX;
    const dy = e.clientY - drag.current.startY;

    if (!drag.current.moved) {
      const isHorizontalDrag =
        Math.abs(dx) > DRAG_THRESHOLD && Math.abs(dx) > Math.abs(dy);

      if (!isHorizontalDrag) return;

      drag.current.moved = true;
      el.setPointerCapture(e.pointerId);
      el.classList.add("isDragging");
    }

    el.scrollLeft = drag.current.startScrollLeft - dx;
    e.preventDefault();
  }

  function endDragCapture(e: React.PointerEvent) {
    const el = scrollerRef.current;
    if (!el) return;

    drag.current.isDown = false;

    if (drag.current.moved && drag.current.pointerId != null) {
      try {
        el.releasePointerCapture(drag.current.pointerId);
      } catch {}
    }

    drag.current.pointerId = null;
    el.classList.remove("isDragging");

    setTimeout(() => {
      drag.current.moved = false;
    }, 0);
  }

  function onClickCapture(e: React.MouseEvent) {
    if (drag.current.moved) {
      e.preventDefault();
      e.stopPropagation();
    }
  }

  return (
    <section className="rail">
      <div className="rail__head">
        <div className="rail__titleWrap">
          <h2 className="rail__title">{title}</h2>
          <div className="rail__sub">{subtitle}</div>
        </div>

        <div className="rail__actions">
          <button
            className="rail__btn"
            type="button"
            onClick={() => scrollByDir(-1)}
            aria-label="Nach links scrollen"
            disabled={!canScroll}
          >
            ‹
          </button>
          <button
            className="rail__btn"
            type="button"
            onClick={() => scrollByDir(1)}
            aria-label="Nach rechts scrollen"
            disabled={!canScroll}
          >
            ›
          </button>
        </div>
      </div>

      <div className={`rail__scrollerWrap ${hasMoreRight ? "hasMoreRight" : ""}`}>
        <div
          ref={scrollerRef}
          className="rail__scroller"
          onPointerDownCapture={onPointerDownCapture}
          onPointerMoveCapture={onPointerMoveCapture}
          onPointerUp={endDragCapture}
          onPointerCancel={endDragCapture}
          onClickCapture={onClickCapture}
          role="region"
          aria-label="Horizontale Angebotsliste"
        >
          {loading ? (
            Array.from({ length: skeletonCount }).map((_, i) => (
              <SkeletonCard key={`sk-${i}`} />
            ))
          ) : offers.length === 0 ? (
            <div className="rail__empty">{emptyText}</div>
          ) : (
            offers.map((o) => (
              <ContentCard
                key={o.id}
                id={o.id}
                title={o.title}
                subtitle={o.subtitle ?? undefined}
                imageSrc={o.imageSrc ?? undefined}
                destination={o.destination ?? undefined}
                startDate={o.startDate ?? undefined}
                endDate={o.endDate ?? undefined}
                adults={o.adults ?? undefined}
                children={o.children ?? undefined}
                infants={o.infants ?? undefined}
                priceCents={o.priceCents}
                currency={o.currency}
                badges={(o.badges ?? []) as ContentCardBadge[]}
              />
            ))
          )}
        </div>
      </div>
    </section>
  );
}
