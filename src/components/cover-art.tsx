"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

interface CoverArtProps {
  alt: string;
  gameTitle: string;
  src: string | null;
  className: string;
}

export function CoverArt({ alt, gameTitle, src, className }: CoverArtProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showFallback = !src || failedSrc === src;

  useEffect(() => {
    if (!src?.startsWith("blob:")) return;
    return () => URL.revokeObjectURL(src);
  }, [src]);

  return (
    <div aria-label={alt} className={`${className}${showFallback ? " pixel-cover-fallback" : ""}`} role="img">
      {showFallback ? (
        <span aria-hidden="true" className="pixel-cover-title">
          {gameTitle.slice(0, 1).toUpperCase()}
        </span>
      ) : (
        <Image
          alt=""
          className="cover-image"
          fill
          onError={() => setFailedSrc(src)}
          sizes="(max-width: 640px) 100vw, (max-width: 900px) 50vw, 33vw"
          src={src}
          unoptimized
        />
      )}
      {showFallback && <span aria-hidden="true" className="pixel-cover-caption">NO COVER / INSERT COIN</span>}
    </div>
  );
}
