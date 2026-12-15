import Link from "next/link";
import { ArrowDown, ArrowUpRight, Gamepad2 } from "lucide-react";

export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="hero">
      <div aria-hidden="true" className="hero-orbit hero-orbit-one" />
      <div aria-hidden="true" className="hero-orbit hero-orbit-two" />
      <div className="shell hero-content">
        <p className="eyebrow"><span /> EL PUNTO DE ENCUENTRO GAMER</p>
        <h1 id="hero-title">
          Juega. Analiza.
          <br />
          <span>Vuelve a empezar.</span>
        </h1>
        <p className="hero-copy">
          Reseñas honestas, opiniones sin filtros y conversaciones sobre los
          mundos que no queremos abandonar.
        </p>
        <div className="hero-actions">
          <Link className="button button-primary" href="/reviews">
            Descubrir reseñas <ArrowUpRight aria-hidden="true" size={17} />
          </Link>
          <a className="hero-scroll" href="#latest-reviews">
            <ArrowDown aria-hidden="true" size={15} /> Bajar al contenido
          </a>
        </div>
        <div aria-hidden="true" className="hero-stamp">
          <Gamepad2 size={26} />
          <span>PRESS<br />START</span>
        </div>
        <p className="hero-index">01 <span>/</span> 04</p>
      </div>
    </section>
  );
}
