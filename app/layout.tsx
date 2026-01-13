import "./globals.css";
import "./app_layout.css";

import TopBar from "@/components/layout/top_bar";
import Footer from "../components/footer/footer";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="de">
      <body>
        <div className="app_shell">
          {/* 1) HEADER */}
          <TopBar />

          {/* 2/3/4) LEFT / BODY / RIGHT */}
          <div className="app_row">
            <aside className="app_left" aria-label="Left Sidebar">
              {/* Platzhalter */}
            </aside>

            <main className="app_main" aria-label="Body">
              <div className="app_mainScroll">{children}</div>
            </main>

            <aside className="app_right" aria-label="Right Sidebar">
              {/* Platzhalter */}
            </aside>
          </div>

          {/* 5) FOOTER */}
          <div className="app_footer">
            <Footer />
          </div>
        </div>
      </body>
    </html>
  );
}

