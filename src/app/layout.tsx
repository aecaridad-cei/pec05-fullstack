import type { Metadata } from "next";
import { Silkscreen, Space_Mono } from "next/font/google";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";

const pixelFont = Silkscreen({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-pixel",
});
const bodyFont = Space_Mono({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-body",
});

export const metadata: Metadata = {
  title: {
    default: "Respawn Blog | Crítica en otro nivel",
    template: "%s | Respawn Blog",
  },
  description:
    "Reseñas honestas, opiniones sin filtros y conversaciones sobre videojuegos.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body className={`${pixelFont.variable} ${bodyFont.variable}`}>
        <SiteHeader />
        {children}
        <footer className="site-footer">
          <div className="shell footer-inner">
            <span className="footer-brand">RESPAWN<span>.</span></span>
            <p>Opiniones de jugadores, para jugadores.</p>
            <span className="footer-copy">© 2026 Respawn Blog</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
