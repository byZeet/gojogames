"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Bell, Calendar, Heart } from "lucide-react";
import { Juego } from "@/types";
import { useStore } from "@/context/StoreContext";

interface NextLaunchGameProps {
  initialGames?: Juego[];
}

const NextLaunchGame: React.FC<NextLaunchGameProps> = ({ initialGames = [] }) => {
  const { toggleFavorite, isFavorite, notify } = useStore();
  const [remindedIds, setRemindedIds] = useState<string[]>([]);

  const toggleReminder = (juego: Juego) => {
    setRemindedIds((prev) => {
      const exists = prev.includes(juego._id);
      if (exists) {
        notify(`Aviso desactivado para ${juego.titulo}`, "info");
        return prev.filter((id) => id !== juego._id);
      }
      notify(`Te avisaremos en el lanzamiento de ${juego.titulo}`, "success");
      return [...prev, juego._id];
    });
  };

  if (initialGames.length === 0) return null;

  return (
    <section
      id="proximos"
      className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14"
    >
      <div data-reveal-heading className="mb-6">
        <h2 className="font-display text-2xl sm:text-[28px] font-medium tracking-[-0.015em] text-[#F2F2F4]">
          Próximos lanzamientos
        </h2>
        <p className="text-sm text-[#71717A] mt-1">
          Activa recordatorios para recibir aviso el día de salida
        </p>
      </div>

      <div
        data-reveal-grid
        className="flex md:grid md:grid-cols-2 lg:grid-cols-4 gap-5 overflow-x-auto md:overflow-visible snap-x snap-mandatory no-scrollbar pb-2 md:pb-0"
      >
        {initialGames.map((juego) => {
          const favorite = isFavorite(juego._id);
          const reminded = remindedIds.includes(juego._id);

          return (
            <article
              key={juego._id}
              data-reveal-card
              className="group min-w-[272px] sm:min-w-[300px] md:min-w-0 snap-start rounded-[24px] bg-[#18181B] border border-white/[0.08] hover:border-[#3B82F6]/45 overflow-hidden flex flex-col transition-colors duration-200"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#202025]">
                <Link href={`/games/${juego._id}`} className="block w-full h-full">
                  <Image
                    src={juego.foto}
                    alt={juego.titulo}
                    fill
                    sizes="(max-width: 640px) 85vw, (max-width: 1024px) 48vw, 24vw"
                    className="object-cover transition-transform duration-300 ease-smooth group-hover:scale-[1.04]"
                  />
                </Link>

                <button
                  type="button"
                  onClick={() => toggleFavorite(juego)}
                  aria-pressed={favorite}
                  aria-label={`Guardar ${juego.titulo} en favoritos`}
                  className={`absolute top-3 right-3 w-9 h-9 rounded-full backdrop-blur-md border flex items-center justify-center transition-colors duration-150 ${
                    favorite
                      ? "bg-[#3B82F6] border-[#3B82F6] text-white"
                      : "bg-[#111113]/65 hover:bg-[#111113]/90 border-white/[0.16] text-white/85 hover:text-white"
                  }`}
                >
                  <Heart
                    className="w-4 h-4"
                    strokeWidth={1.85}
                    fill={favorite ? "currentColor" : "none"}
                  />
                </button>
              </div>

              {/* Centered release date pill on seam */}
              <div className="relative z-10 -mt-3.5 h-7 flex items-center justify-center px-3">
                <span className="px-3.5 py-1 rounded-full bg-[#FACC15] text-[#111113] text-xs font-mono font-semibold tabular-nums inline-flex items-center gap-1.5 shadow-md">
                  <Calendar className="w-3 h-3" strokeWidth={2.2} />
                  {juego.fecha}
                </span>
              </div>

              <div className="px-4 pt-2 pb-5 flex-1 flex flex-col items-center text-center justify-between gap-3">
                <div className="w-full space-y-1">
                  <h3 className="text-[15px] font-medium text-[#F2F2F4] truncate">
                    {juego.titulo}
                  </h3>
                  <p className="text-xs text-[#71717A] truncate">{juego.genero}</p>
                </div>

                <button
                  type="button"
                  onClick={() => toggleReminder(juego)}
                  aria-pressed={reminded}
                  aria-label={`Recordatorio para ${juego.titulo}`}
                  className={`h-10 px-5 rounded-full border-2 text-xs font-medium inline-flex items-center gap-2 transition-colors duration-150 active:scale-[0.97] ${
                    reminded
                      ? "bg-[#3B82F6] border-[#3B82F6] text-white"
                      : "bg-transparent border-[#3B82F6]/75 hover:bg-[#3B82F6] hover:border-[#3B82F6] text-[#93C5FD] hover:text-white"
                  }`}
                >
                  <Bell
                    className="w-3.5 h-3.5"
                    strokeWidth={1.85}
                    fill={reminded ? "currentColor" : "none"}
                  />
                  <span>{reminded ? "Aviso activado" : "Avísame"}</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};

export default NextLaunchGame;
