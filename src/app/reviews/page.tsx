import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ReviewsExplorer } from "@/components/reviews-explorer";

export default function ReviewsPage() {
  return (
    <main className="page-main">
      <section className="reviews-intro shell">
        <p className="eyebrow"><span /> BIBLIOTECA DE ANÁLISIS</p>
        <div className="intro-row">
          <div>
            <h1>Encuentra tu<br /><span>siguiente mundo.</span></h1>
            <p>Opiniones reales para partidas que dejan huella.</p>
          </div>
          <Link className="text-link" href="/#latest-reviews">
            Volver al inicio <ArrowUpRight aria-hidden="true" size={16} />
          </Link>
        </div>
      </section>
      <ReviewsExplorer />
    </main>
  );
}
