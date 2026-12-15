import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";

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
      <body>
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
