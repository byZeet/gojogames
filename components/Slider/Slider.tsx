import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Juego } from "@/types";
import wallpaper2 from "../../public/assets/img/wallpaper2.webp";

interface SliderProps {
  featuredGame?: Juego | null;
}

export const Slider: React.FC<SliderProps> = ({ featuredGame }) => {
  const title = featuredGame?.titulo ?? "Call of Duty: Modern Warfare III";
  const genre = featuredGame?.genero ?? "FPS · Acción";
  const price = featuredGame ? featuredGame.precio.toFixed(2) : "45.99";
  const originalPrice =
    featuredGame && featuredGame.precio_original > featuredGame.precio
      ? featuredGame.precio_original.toFixed(2)
      : "69.99";
  const discount =
    featuredGame && featuredGame.oferta_aplicada > 0
      ? featuredGame.oferta_aplicada
      : 34;
  const href = featuredGame ? `/games/${featuredGame._id}` : "/#tendencias";

  return (
    <section
      className="relative w-full min-h-[460px] lg:min-h-[540px] flex items-end overflow-hidden border-b border-white/[0.06]"
      aria-label="Título destacado"
    >
      <Image
        src={wallpaper2}
        alt={title}
        fill
        priority
        quality={82}
        sizes="100vw"
        className="object-cover object-center"
      />

      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "linear-gradient(95deg, rgba(17,17,19,0.92) 0%, rgba(17,17,19,0.72) 44%, rgba(17,17,19,0.18) 100%)",
        }}
      />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "linear-gradient(180deg, rgba(17,17,19,0.35) 0%, transparent 45%, #111113 100%)",
        }}
      />

      <div className="relative z-10 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 pt-28 pb-12 lg:pb-16">
        <div className="max-w-xl space-y-5">
          <div className="flex items-center gap-2.5 text-xs font-mono text-[#A1A1AA]">
            <span className="inline-flex items-center gap-1.5 text-[#F2F2F4]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#3B82F6]" />
              Destacado
            </span>
            <span className="text-white/20">/</span>
            <span>{genre}</span>
          </div>

          <h1 className="font-display text-3xl sm:text-5xl lg:text-[56px] font-medium tracking-[-0.025em] leading-[1.06] text-[#F2F2F4]">
            {title}
          </h1>

          <p className="text-sm sm:text-base text-[#A1A1AA] max-w-md leading-relaxed">
            {featuredGame?.descripcion ||
              "Campaña táctica, multijugador competitivo y entrega digital inmediata para PC."}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href={href}
              className="h-11 px-5 rounded-xl bg-[#F2F2F4] hover:bg-white text-[#111113] text-sm font-medium inline-flex items-center gap-2 transition-colors duration-150 active:scale-[0.98]"
            >
              <span>Ver ficha</span>
              <span className="font-mono tabular-nums text-[#111113]/80">
                {price}€
              </span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
            </Link>

            <Link
              href="/#ofertas"
              className="h-11 px-4 rounded-xl bg-[#18181B]/80 hover:bg-[#222226] border border-white/[0.12] text-[#F2F2F4] text-sm font-medium inline-flex items-center gap-2 backdrop-blur-sm transition-colors duration-150"
            >
              <span>Ver ofertas</span>
            </Link>

            {discount > 0 && (
              <div className="flex items-center gap-2 pl-1 font-mono tabular-nums">
                <span className="text-xs px-2 py-1 rounded-md bg-[#3B82F6]/20 border border-[#3B82F6]/40 text-[#93C5FD]">
                  -{discount}%
                </span>
                <span className="text-sm text-[#71717A] line-through">
                  {originalPrice}€
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
