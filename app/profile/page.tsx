"use client";

import { useEffect, useMemo, useState } from "react";
import { initials } from "@/lib/initials";

type User = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  avatarUrl: string | null;
  birthDate: string;
  newsletter: boolean;
  createdAt: string;
  paymentInfo?: {
    paypalEmail: string | null;
    iban: string | null;
    accountHolder: string | null;
  } | null;
};

type Offer = {
  id: string;
  title: string;
  destination: string | null;
  startDate: string | null;
  endDate: string | null;
  priceCents: number;
  currency: string;
  imageSrc: string | null;
};

type Tab = "profile" | "payments" | "listings";

export default function ProfilePage() {
  const [tab, setTab] = useState<Tab>("profile");
  const [user, setUser] = useState<User | null>(null);
  const [payment, setPayment] = useState<{ paypalEmail: string | null; iban: string | null; accountHolder: string | null } | null>(null);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);

  const userInitials = useMemo(() => {
    if (!user) return "U";
    return initials(user.firstName, user.lastName);
  }, [user]);

  async function load() {
    setLoading(true);
    try {
      const pr = await fetch("/api/profile", { cache: "no-store" });
      const pj = await pr.json();
      setUser(pj.user ?? null);

      const payR = await fetch("/api/payments", { cache: "no-store" });
      if (payR.ok) {
        const payJ = await payR.json();
        setPayment(payJ.paymentInfo ?? null);
      }

      const or = await fetch("/api/me/offers?status=active", { cache: "no-store" });
      if (or.ok) {
        const oj = await or.json();
        setOffers(oj.offers ?? []);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  if (loading) return <div style={{ padding: 24 }}>Loading…</div>;
  if (!user) return <div style={{ padding: 24 }}>Nicht eingeloggt.</div>;

  return (
    <div style={{ maxWidth: 960, margin: "0 auto", padding: 24 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 16 }}>
        {user.avatarUrl ? (
          <img
            src={user.avatarUrl}
            alt="avatar"
            style={{ width: 56, height: 56, borderRadius: 999, objectFit: "cover" }}
          />
        ) : (
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 999,
              display: "grid",
              placeItems: "center",
              border: "1px solid #ddd",
              fontWeight: 800,
            }}
            title={`${user.firstName} ${user.lastName}`}
          >
            {userInitials}
          </div>
        )}

        <div>
          <div style={{ fontSize: 18, fontWeight: 800 }}>
            {user.firstName} {user.lastName}
          </div>
          <div style={{ opacity: 0.7 }}>{user.email}</div>
        </div>

        <button
          onClick={async () => {
            await fetch("/api/auth/logout", { method: "POST" });
            window.location.href = "/";
          }}
          style={{ marginLeft: "auto", padding: "10px 12px" }}
        >
          Logout
        </button>
      </div>

      <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        <TabBtn active={tab === "profile"} onClick={() => setTab("profile")}>Profil</TabBtn>
        <TabBtn active={tab === "payments"} onClick={() => setTab("payments")}>Zahlungsinfos</TabBtn>
        <TabBtn active={tab === "listings"} onClick={() => setTab("listings")}>Aktive Listings</TabBtn>
      </div>

      {tab === "profile" && <ProfileTab user={user} onDone={load} />}
      {tab === "payments" && <PaymentsTab payment={payment} onDone={load} />}
      {tab === "listings" && <ListingsTab offers={offers} />}
    </div>
  );
}

function TabBtn({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      style={{
        padding: "10px 12px",
        borderRadius: 12,
        border: "1px solid #ddd",
        fontWeight: 700,
        opacity: active ? 1 : 0.6,
      }}
    >
      {children}
    </button>
  );
}

function ProfileTab({ user, onDone }: { user: User; onDone: () => Promise<void> }) {
  const [firstName, setFirstName] = useState(user.firstName);
  const [lastName, setLastName] = useState(user.lastName);
  const [avatarUrl, setAvatarUrl] = useState(user.avatarUrl ?? "");
  const [newsletter, setNewsletter] = useState(user.newsletter);

  const [newEmail, setNewEmail] = useState("");
  const [emailPw, setEmailPw] = useState("");

  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");

  return (
    <div style={{ border: "1px solid #ddd", borderRadius: 16, padding: 16 }}>
      <h3 style={{ marginTop: 0 }}>Profil</h3>

      <label style={{ display: "block", marginBottom: 8 }}>
        Vorname
        <input value={firstName} onChange={(e) => setFirstName(e.target.value)} style={{ width: "100%" }} />
      </label>

      <label style={{ display: "block", marginBottom: 8 }}>
        Nachname
        <input value={lastName} onChange={(e) => setLastName(e.target.value)} style={{ width: "100%" }} />
      </label>

      <label style={{ display: "block", marginBottom: 8 }}>
        Avatar URL (später Upload)
        <input value={avatarUrl} onChange={(e) => setAvatarUrl(e.target.value)} style={{ width: "100%" }} />
      </label>

      <label style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 12 }}>
        <input type="checkbox" checked={newsletter} onChange={(e) => setNewsletter(e.target.checked)} />
        Newsletter
      </label>

      <button
        onClick={async () => {
          const r = await fetch("/api/profile", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ firstName, lastName, avatarUrl, newsletter }),
          });
          const j = await r.json().catch(() => ({}));
          if (!r.ok) return alert(j.error || "Update fehlgeschlagen");
          await onDone();
        }}
        style={{ padding: "10px 12px", marginBottom: 16 }}
      >
        Speichern
      </button>

      <hr />

      <h4>E-Mail ändern</h4>
      <input placeholder="Neue E-Mail" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} style={{ width: "100%", marginBottom: 8 }} />
      <input placeholder="Passwort zur Bestätigung" type="password" value={emailPw} onChange={(e) => setEmailPw(e.target.value)} style={{ width: "100%", marginBottom: 8 }} />
      <button
        onClick={async () => {
          const r = await fetch("/api/profile/change-email", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ newEmail, password: emailPw }),
          });
          const j = await r.json().catch(() => ({}));
          if (!r.ok) return alert(j.error || "E-Mail Änderung fehlgeschlagen");
          alert("E-Mail geändert.");
          setNewEmail("");
          setEmailPw("");
          await onDone();
        }}
        style={{ padding: "10px 12px", marginBottom: 16 }}
      >
        E-Mail ändern
      </button>

      <hr />

      <h4>Passwort ändern</h4>
      <input placeholder="Aktuelles Passwort" type="password" value={currentPw} onChange={(e) => setCurrentPw(e.target.value)} style={{ width: "100%", marginBottom: 8 }} />
      <input placeholder="Neues Passwort (min 8)" type="password" value={newPw} onChange={(e) => setNewPw(e.target.value)} style={{ width: "100%", marginBottom: 8 }} />
      <button
        onClick={async () => {
          const r = await fetch("/api/profile/change-password", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ currentPassword: currentPw, newPassword: newPw }),
          });
          const j = await r.json().catch(() => ({}));
          if (!r.ok) return alert(j.error || "Passwort Änderung fehlgeschlagen");
          alert("Passwort geändert.");
          setCurrentPw("");
          setNewPw("");
        }}
        style={{ padding: "10px 12px" }}
      >
        Passwort ändern
      </button>
    </div>
  );
}

function PaymentsTab({
  payment,
  onDone,
}: {
  payment: { paypalEmail: string | null; iban: string | null; accountHolder: string | null } | null;
  onDone: () => Promise<void>;
}) {
  const [paypalEmail, setPaypalEmail] = useState(payment?.paypalEmail ?? "");
  const [iban, setIban] = useState(payment?.iban ?? "");
  const [accountHolder, setAccountHolder] = useState(payment?.accountHolder ?? "");

  return (
    <div style={{ border: "1px solid #ddd", borderRadius: 16, padding: 16 }}>
      <h3 style={{ marginTop: 0 }}>Zahlungsinfos</h3>

      <label style={{ display: "block", marginBottom: 8 }}>
        PayPal E-Mail
        <input value={paypalEmail} onChange={(e) => setPaypalEmail(e.target.value)} style={{ width: "100%" }} />
      </label>

      <label style={{ display: "block", marginBottom: 8 }}>
        IBAN
        <input value={iban} onChange={(e) => setIban(e.target.value)} style={{ width: "100%" }} />
      </label>

      <label style={{ display: "block", marginBottom: 12 }}>
        Kontoinhaber
        <input value={accountHolder} onChange={(e) => setAccountHolder(e.target.value)} style={{ width: "100%" }} />
      </label>

      <button
        onClick={async () => {
          const r = await fetch("/api/payments", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              paypalEmail: paypalEmail || null,
              iban: iban || null,
              accountHolder: accountHolder || null,
            }),
          });
          const j = await r.json().catch(() => ({}));
          if (!r.ok) return alert(j.error || "Speichern fehlgeschlagen");
          alert("Gespeichert.");
          await onDone();
        }}
        style={{ padding: "10px 12px" }}
      >
        Speichern
      </button>
    </div>
  );
}

function ListingsTab({ offers }: { offers: Offer[] }) {
  return (
    <div style={{ border: "1px solid #ddd", borderRadius: 16, padding: 16 }}>
      <h3 style={{ marginTop: 0 }}>Aktive Listings</h3>

      {offers.length === 0 ? (
        <div style={{ opacity: 0.7 }}>Keine aktiven Listings.</div>
      ) : (
        <div style={{ display: "grid", gap: 12 }}>
          {offers.map((o) => (
            <div key={o.id} style={{ border: "1px solid #eee", borderRadius: 12, padding: 12 }}>
              <div style={{ fontWeight: 800 }}>{o.title}</div>
              <div style={{ opacity: 0.75 }}>
                {(o.destination ?? "—")} • {o.startDate ? new Date(o.startDate).toLocaleDateString() : "—"} • {(o.priceCents / 100).toFixed(0)} {o.currency}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
