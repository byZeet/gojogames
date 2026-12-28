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
  popoutClass?: string;
}

const CATEGORIES: CategoryItem[] = [
  { label: "Acción", wallpaper: wallpaperaccion, foreground: accionmain, popoutClass: "w-[66%] h-[130%] left-1" },
  { label: "Aventura", wallpaper: wallpaperaventura, foreground: aventuramain, popoutClass: "w-[68%] h-[132%] left-1" },
  { label: "Arcade", wallpaper: wallpaperarcade, foreground: arcademain, popoutClass: "w-[70%] h-[132%] left-0" },
  { label: "FPS", wallpaper: wallpaperfps, foreground: fpsmain, popoutClass: "w-[68%] h-[132%] left-1" },
  { label: "Indies", wallpaper: wallpaperindie, foreground: indiesmain, popoutClass: "w-[64%] h-[126%] left-2" },
  { label: "Simulación", wallpaper: wallpapersimulacion, foreground: simulacionmain, popoutClass: "w-[78%] h-[122%] -left-2" },
  { label: "Lucha", wallpaper: wallpaperlucha, foreground: luchamain, popoutClass: "w-[64%] h-[130%] left-2" },
  { label: "RPG", wallpaper: wallpaperrpg, foreground: rpgmain, popoutClass: "w-[64%] h-[130%] left-2" },
  { label: "Coop Online", wallpaper: wallpapercoop, foreground: coopmain, popoutClass: "w-[74%] h-[130%] left-0" },
  { label: "Deporte", wallpaper: wallpaperdeporte, foreground: deportemain, popoutClass: "w-[66%] h-[130%] left-2" },
  { label: "Gestión", wallpaper: wallpapergestion, foreground: gestionmain, popoutClass: "w-[64%] h-[128%] left-2" },
  { label: "MMO", wallpaper: wallpapermmo, foreground: mmonmain, popoutClass: "w-[68%] h-[132%] left-1" },
];

export const CardCategory = () => {
  return (
    <section
      id="categorias"
      className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14"
    >
      <div data-reveal-heading className="mb-10">
        <h2 className="font-display text-2xl sm:text-[28px] font-medium tracking-[-0.015em] text-[#F2F2F4]">
          Categorías
        </h2>
        <p className="text-sm text-[#71717A] mt-1">
          Explora el catálogo por género y estilo de juego
        </p>
      </div>

      <div
        data-reveal-grid
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-6 gap-y-14 sm:gap-y-16 pt-6"
      >
        {CATEGORIES.map((category) => (
          <div
            key={category.label}
            data-reveal-card
            className="group relative h-[196px] overflow-visible cursor-pointer select-none"
          >
            {/* Fondo recortado con bordes redondeados y oscurecimiento en hover */}
            <div className="absolute inset-0 rounded-2xl overflow-hidden bg-[#18181B] border border-white/[0.09] group-hover:border-[#3B82F6]/50 transition-colors duration-200">
              <Image
                src={category.wallpaper}
                alt={`Fondo ${category.label}`}
                fill
                sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 24vw"
                className="object-cover opacity-75 transition-[filter,transform] duration-300 ease-smooth group-hover:brightness-50 group-hover:scale-[1.04]"
              />
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    "linear-gradient(95deg, rgba(17,17,19,0.12) 0%, rgba(17,17,19,0.78) 100%)",
                }}
              />
            </div>

            {/* Personaje en efecto 3D pop-out sobresaliendo por encima del borde superior */}
            <div
              className={`pointer-events-none absolute bottom-0 z-10 origin-bottom transition-transform duration-300 ease-smooth group-hover:scale-[1.08] group-hover:-translate-y-1.5 ${
                category.popoutClass ?? "w-[66%] h-[130%] left-1"
              }`}
            >
              <Image
                src={category.foreground}
                alt={category.label}
                fill
                sizes="(max-width: 640px) 60vw, 240px"
                className="object-contain object-bottom drop-shadow-[0_14px_20px_rgba(0,0,0,0.65)]"
              />
            </div>

            {/* Etiqueta de categoría */}
            <div className="relative z-20 h-full flex items-center justify-end pr-5 pl-[54%] text-right">
              <span className="font-display text-xl font-medium text-[#F2F2F4] tracking-[-0.01em] drop-shadow-[0_2px_10px_rgba(0,0,0,0.75)] transition-transform duration-200 ease-smooth group-hover:-translate-x-1">
                {category.label}
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
