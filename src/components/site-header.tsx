import Link from "next/link";
import { Gamepad2 } from "lucide-react";

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="shell header-inner">
        <Link aria-label="Respawn Blog, inicio" className="brand" href="/">
          <span className="brand-mark">
            <Gamepad2 aria-hidden="true" size={21} />
          </span>
          <span>
            <strong>RESPAWN</strong>
            <small>CRÍTICA EN OTRO NIVEL</small>
          </span>
        </Link>
        <nav aria-label="Navegación principal" className="main-nav">
          <Link href="/">Inicio</Link>
          <Link href="/reviews">Reseñas</Link>
        </nav>
        <Link className="header-cta" href="/reviews">
          Explorar reseñas <span aria-hidden="true">↗</span>
        </Link>
      </div>
    </header>
  );
}
