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
  const title = "Call of Duty: Modern Warfare III";
  const genre = "FPS · Acción";
  const price = "45.99";
  const originalPrice = "69.99";
  const discount = 34;
  const href = featuredGame ? `/games/steam-1938090` : "/#tendencias";

  return (
    <section
      data-hero-section
      className="relative w-full min-h-[540px] lg:min-h-[620px] flex items-end overflow-hidden"
      aria-label="Título destacado"
    >
      <div data-hero-bg className="absolute inset-0 -top-6 -bottom-10">
        <Image
          src={wallpaper2}
          alt={title}
          fill
          priority
          quality={85}
          sizes="100vw"
          className="object-cover object-[center_20%]"
        />
      </div>

      {/* Suave viñeta izquierda solo para legibilidad del texto sin tapar el rostro central */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "linear-gradient(95deg, rgba(17,17,19,0.88) 0%, rgba(17,17,19,0.45) 36%, rgba(17,17,19,0.05) 68%, rgba(17,17,19,0.25) 100%)",
        }}
      />

      {/* Degradado inferior continuo sin línea de corte hacia #111113 */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "linear-gradient(180deg, rgba(17,17,19,0.22) 0%, rgba(17,17,19,0) 22%, rgba(17,17,19,0) 52%, rgba(17,17,19,0.72) 82%, #111113 100%)",
        }}
      />

      <div className="relative z-10 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 pt-32 pb-16 lg:pb-20">
        <div className="max-w-lg space-y-5">
          <div
            data-hero-item
            className="flex items-center gap-2.5 text-xs font-mono text-[#A1A1AA]"
          >
            <span className="inline-flex items-center gap-1.5 text-[#F2F2F4]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#3B82F6]" />
              Destacado
            </span>
            <span className="text-white/25">/</span>
            <span>{genre}</span>
          </div>

          <h1
            data-hero-item
            className="font-display text-3xl sm:text-5xl lg:text-[54px] font-medium tracking-[-0.025em] leading-[1.06] text-[#F2F2F4]"
          >
            {title}
          </h1>

          <p
            data-hero-item
            className="text-sm sm:text-base text-[#D4D4D8] max-w-md leading-relaxed"
          >
            Campaña táctica, multijugador competitivo y modo Zombies de mundo abierto
            con entrega digital inmediata para PC.
          </p>

          <div
            data-hero-item
            className="flex flex-wrap items-center gap-3 pt-1"
          >
            <Link
              href={href}
              className="h-11 px-6 rounded-full bg-[#F2F2F4] hover:bg-white text-[#111113] text-sm font-medium inline-flex items-center gap-2 transition-colors duration-150 active:scale-[0.98]"
            >
              <span>Ver ficha</span>
              <span className="font-mono tabular-nums text-[#111113]/80">
                {price}€
              </span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
            </Link>

            <Link
              href="/#ofertas"
              className="h-11 px-5 rounded-full bg-white/[0.08] hover:bg-white/[0.15] border border-white/[0.16] text-white text-sm font-medium inline-flex items-center gap-2 backdrop-blur-md transition-colors duration-150"
            >
              <span>Ver ofertas</span>
            </Link>

            {discount > 0 && (
              <div className="flex items-center gap-2 pl-1 font-mono tabular-nums">
                <span className="text-xs px-2.5 py-1 rounded-full bg-[#3B82F6] text-white font-medium">
                  -{discount}%
                </span>
                <span className="text-sm text-[#A1A1AA] line-through">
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
