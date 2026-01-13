import "./globals.css";
import TopBar from "@/components/layout/top_bar";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="de">
      <body>
        <TopBar />

        {children}
      </body>
    </html>
  );
}
