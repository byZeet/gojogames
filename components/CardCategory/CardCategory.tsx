import React from "react";
import Image, { StaticImageData } from "next/image";

import wallpaperaccion from "../../public/assets/img/wallpaperaccion.webp";
import wallpaperarcade from "../../public/assets/img/wallpaperarcade.webp";
import wallpaperaventura from "../../public/assets/img/wallpaperaventura.webp";
import wallpapercoop from "../../public/assets/img/wallpapercoop.webp";
import wallpaperfps from "../../public/assets/img/wallpaperfps.webp";
import wallpaperindie from "../../public/assets/img/wallpaperindie.avif";
import wallpaperlucha from "../../public/assets/img/wallpaperlucha.webp";
import wallpaperrpg from "../../public/assets/img/wallpaperrpg.webp";
import wallpapersimulacion from "../../public/assets/img/wallpapersimulacion.webp";
import wallpaperdeporte from "../../public/assets/img/wallpaperdeportes.avif";
import wallpapermmo from "../../public/assets/img/wallpapermmo.avif";
import wallpapergestion from "../../public/assets/img/wallpapergestion.avif";

import accionmain from "../../public/assets/img/accionmain.webp";
import arcademain from "../../public/assets/img/arcademain.webp";
import aventuramain from "../../public/assets/img/aventuramain.webp";
import coopmain from "../../public/assets/img/coopmain.webp";
import fpsmain from "../../public/assets/img/fpsmain.webp";
import indiesmain from "../../public/assets/img/indiesmain.webp";
import luchamain from "../../public/assets/img/luchamain.webp";
import rpgmain from "../../public/assets/img/rpgmain.webp";
import gestionmain from "../../public/assets/img/gestionmain.webp";
import deportemain from "../../public/assets/img/deportemain.webp";
import simulacionmain from "../../public/assets/img/simulacionmain.webp";
import mmonmain from "../../public/assets/img/mmomain.webp";

interface CategoryItem {
  label: string;
  wallpaper: StaticImageData;
  foreground: StaticImageData;
}

const CATEGORIES: CategoryItem[] = [
  { label: "Acción", wallpaper: wallpaperaccion, foreground: accionmain },
  { label: "Aventura", wallpaper: wallpaperaventura, foreground: aventuramain },
  { label: "Arcade", wallpaper: wallpaperarcade, foreground: arcademain },
  { label: "FPS", wallpaper: wallpaperfps, foreground: fpsmain },
  { label: "Indies", wallpaper: wallpaperindie, foreground: indiesmain },
  { label: "Simulación", wallpaper: wallpapersimulacion, foreground: simulacionmain },
  { label: "Lucha", wallpaper: wallpaperlucha, foreground: luchamain },
  { label: "RPG", wallpaper: wallpaperrpg, foreground: rpgmain },
  { label: "Coop Online", wallpaper: wallpapercoop, foreground: coopmain },
  { label: "Deporte", wallpaper: wallpaperdeporte, foreground: deportemain },
  { label: "Gestión", wallpaper: wallpapergestion, foreground: gestionmain },
  { label: "MMO", wallpaper: wallpapermmo, foreground: mmonmain },
];

export const CardCategory = () => {
  return (
    <section
      id="categorias"
      className="cv-auto max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14"
    >
      <div className="mb-6">
        <h2 className="font-display text-2xl sm:text-[28px] font-medium tracking-[-0.015em] text-[#F2F2F4]">
          Categorías
        </h2>
        <p className="text-sm text-[#71717A] mt-1">
          Explora el catálogo por género y estilo de juego
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {CATEGORIES.map((category) => (
          <div
            key={category.label}
            className="group relative h-[188px] rounded-2xl bg-[#18181B] border border-white/[0.08] hover:border-white/[0.18] overflow-hidden transition-colors duration-150"
          >
            <Image
              src={category.wallpaper}
              alt={`Fondo ${category.label}`}
              fill
              sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 24vw"
              className="object-cover opacity-55 transition-opacity duration-200 group-hover:opacity-40"
            />
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  "linear-gradient(90deg, rgba(17,17,19,0.2) 0%, rgba(17,17,19,0.82) 100%)",
              }}
            />

            <div className="absolute left-3 bottom-0 w-[56%] h-[88%] pointer-events-none transition-transform duration-200 ease-smooth group-hover:-translate-y-0.5">
              <Image
                src={category.foreground}
                alt={category.label}
                fill
                sizes="(max-width: 640px) 50vw, 180px"
                className="object-contain object-bottom"
              />
            </div>

            <div className="relative z-10 h-full flex items-center justify-end pr-5 pl-[52%] text-right">
              <span className="font-display text-lg font-medium text-[#F2F2F4] tracking-[-0.01em]">
                {category.label}
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
