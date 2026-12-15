import { Suspense } from "react";
import { ReviewDetail } from "@/components/review-detail";

interface ReviewDetailPageProps {
  params: Promise<{ id: string }>;
}

export default function ReviewDetailPage({
  params,
}: ReviewDetailPageProps) {
  return (
    <main className="page-main">
      <Suspense fallback={<div aria-label="Cargando reseña" className="detail-loading" role="status" />}>
        {params.then(({ id }) => <ReviewDetail id={id} key={id} />)}
      </Suspense>
    </main>
  );
}
