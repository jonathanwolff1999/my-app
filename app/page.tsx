import OffersRail from "@/components/content/OffersRail";
import Footer from "@/components/footer/footer";

export default function HomePage() {
  return (
    <main
      style={{
        padding: "20px 10px", 
      }}
    >
      <div
        style={{
          maxWidth: "1480px",  
          margin: "0 auto",
          background: "var(--content-bg)",
          borderRadius: "22px",
          padding: "18px 14px 24px 14px", 
        }}
      >


<OffersRail
  title="Beliebte Ziele in deiner Region"
  subtitle="Regional priorisiert (Fallback: allgemein beliebt)"
  fetchUrl="/api/offers?rail=region-popular"
/>

<OffersRail
  title="Teuerste"
  subtitle="Premium-Auswahl"
  fetchUrl="/api/offers?rail=expensive"
/>

<OffersRail
  title="Günstigste"
  subtitle="Best value"
  fetchUrl="/api/offers?rail=cheap"
/>

<OffersRail
  title="Längster Urlaub"
  subtitle="Maximale Anzahl Nächte"
  fetchUrl="/api/offers?rail=longest"
/>
      </div>
    </main>
  );
}



