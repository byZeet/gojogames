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
      className="cv-auto max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14"
    >
      <div className="mb-6">
        <h2 className="font-display text-2xl sm:text-[28px] font-medium tracking-[-0.015em] text-[#F2F2F4]">
          Próximos lanzamientos
        </h2>
        <p className="text-sm text-[#71717A] mt-1">
          Activa recordatorios para recibir aviso el día de salida
        </p>
      </div>

      <div className="flex md:grid md:grid-cols-2 lg:grid-cols-4 gap-5 overflow-x-auto md:overflow-visible snap-x snap-mandatory no-scrollbar pb-2 md:pb-0">
        {initialGames.map((juego) => {
          const favorite = isFavorite(juego._id);
          const reminded = remindedIds.includes(juego._id);

          return (
            <article
              key={juego._id}
              className="group min-w-[272px] sm:min-w-[300px] md:min-w-0 snap-start rounded-2xl bg-[#18181B] border border-white/[0.08] hover:border-white/[0.16] overflow-hidden flex flex-col transition-colors duration-150"
            >
              <Link
                href={`/games/${juego._id}`}
                className="relative aspect-video w-full overflow-hidden bg-[#222226] block"
              >
                <Image
                  src={juego.foto}
                  alt={juego.titulo}
                  fill
                  sizes="(max-width: 640px) 85vw, (max-width: 1024px) 48vw, 24vw"
                  className="object-cover transition-transform duration-300 ease-smooth group-hover:scale-[1.03]"
                />
                <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md bg-[#111113]/85 backdrop-blur-sm border border-white/[0.1] text-[11px] font-mono text-[#EAB308]">
                  Próximamente
                </span>
              </Link>

              <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <Link href={`/games/${juego._id}`}>
                    <h3 className="text-[15px] font-medium text-[#F2F2F4] group-hover:text-white truncate transition-colors">
                      {juego.titulo}
                    </h3>
                  </Link>
                  <p className="text-xs text-[#71717A] truncate mt-1">
                    {juego.genero}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 pt-3 border-t border-white/[0.06]">
                  <span className="inline-flex items-center gap-1.5 text-xs font-mono tabular-nums text-[#A1A1AA]">
                    <Calendar className="w-3.5 h-3.5 text-[#71717A]" strokeWidth={1.75} />
                    {juego.fecha}
                  </span>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => toggleReminder(juego)}
                      aria-pressed={reminded}
                      aria-label={`Recordatorio para ${juego.titulo}`}
                      className={`h-8 px-2.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 transition-colors duration-150 ${
                        reminded
                          ? "bg-[#3B82F6]/15 border-[#3B82F6]/40 text-[#93C5FD]"
                          : "bg-[#222226] border-white/[0.08] text-[#A1A1AA] hover:text-[#F2F2F4] hover:border-white/[0.16]"
                      }`}
                    >
                      <Bell
                        className="w-3.5 h-3.5"
                        strokeWidth={1.75}
                        fill={reminded ? "currentColor" : "none"}
                      />
                      <span>{reminded ? "Avisado" : "Avisar"}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleFavorite(juego)}
                      aria-pressed={favorite}
                      aria-label={`Guardar ${juego.titulo} en favoritos`}
                      className={`w-8 h-8 rounded-lg border flex items-center justify-center transition-colors duration-150 ${
                        favorite
                          ? "bg-[#E5484D]/15 border-[#E5484D]/35 text-[#E5484D]"
                          : "bg-[#222226] border-white/[0.08] text-[#A1A1AA] hover:text-[#F2F2F4] hover:border-white/[0.16]"
                      }`}
                    >
                      <Heart
                        className="w-4 h-4"
                        strokeWidth={1.75}
                        fill={favorite ? "currentColor" : "none"}
                      />
                    </button>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};

export default NextLaunchGame;
