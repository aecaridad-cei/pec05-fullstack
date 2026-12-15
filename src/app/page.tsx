import { Hero } from "@/components/hero";
import { ReviewsExplorer } from "@/components/reviews-explorer";

export default function HomePage() {
  return (
    <main className="page-main">
      <Hero />
      <ReviewsExplorer compact />
    </main>
  );
}
