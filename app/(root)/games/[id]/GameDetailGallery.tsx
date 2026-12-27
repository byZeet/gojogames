"use client";

import React, { useState } from "react";
import Image from "next/image";

interface GameDetailGalleryProps {
  title: string;
  mainImage: string;
  screenshots?: string[];
}

export default function GameDetailGallery({
  title,
  mainImage,
  screenshots = [],
}: GameDetailGalleryProps) {
  const allImages = [mainImage, ...screenshots.filter((img) => img && img !== mainImage)];
  const [activeIndex, setActiveIndex] = useState(0);
  const currentSrc = allImages[activeIndex] ?? mainImage;

  return (
    <div className="space-y-3">
      <div className="relative aspect-video w-full rounded-xl overflow-hidden bg-[#222226] border border-white/[0.08]">
        <Image
          src={currentSrc}
          alt={title}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 58vw"
          className="object-cover"
        />
      </div>

      {allImages.length > 1 && (
        <div className="grid grid-cols-4 gap-2.5">
          {allImages.slice(0, 4).map((img, index) => {
            const active = index === activeIndex;
            return (
              <button
                key={`${img}-${index}`}
                type="button"
                onClick={() => setActiveIndex(index)}
                aria-label={`Ver captura ${index + 1} de ${title}`}
                aria-pressed={active}
                className={`relative aspect-video rounded-lg overflow-hidden bg-[#222226] border transition-[border-color,opacity] duration-150 ${
                  active
                    ? "border-[#3B82F6] opacity-100"
                    : "border-white/[0.08] opacity-65 hover:opacity-100"
                }`}
              >
                <Image
                  src={img}
                  alt={`${title} vista ${index + 1}`}
                  fill
                  sizes="160px"
                  className="object-cover"
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
