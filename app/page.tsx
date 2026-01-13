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
        <OffersRail />
         
<OffersRail /><OffersRail /><OffersRail /><OffersRail /><OffersRail />
      </div>
    </main>
  );
}



