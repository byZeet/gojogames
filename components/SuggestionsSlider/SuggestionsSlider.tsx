import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Juego } from "@/types";

interface SuggestionsSliderProps {
  games: Juego[];
}

const SuggestionsSlider: React.FC<SuggestionsSliderProps> = ({ games }) => {
  if (!games || games.length === 0) return null;

  return (
    <div className="flex gap-4 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-2">
      {games.map((game) => (
        <Link
          href={`/games/${game._id}`}
          key={game._id}
          className="group min-w-[210px] w-[210px] sm:min-w-[230px] sm:w-[230px] snap-start rounded-xl bg-[#18181B] border border-white/[0.08] hover:border-white/[0.16] overflow-hidden flex flex-col transition-colors duration-150 shrink-0"
        >
          <div className="relative aspect-video w-full bg-[#222226] overflow-hidden">
            <Image
              src={game.foto}
              alt={game.titulo}
              fill
              sizes="230px"
              className="object-cover transition-transform duration-300 ease-smooth group-hover:scale-[1.03]"
            />
          </div>
          <div className="p-3 flex-1 flex flex-col justify-between gap-2">
            <div>
              <h3 className="text-sm font-medium text-[#F2F2F4] truncate">
                {game.titulo}
              </h3>
              <p className="text-xs text-[#71717A] truncate mt-0.5">{game.genero}</p>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-white/[0.06] font-mono tabular-nums text-xs">
              {game.fecha ? (
                <span className="text-[#EAB308]">{game.fecha}</span>
              ) : game.oferta_aplicada ? (
                <div className="flex items-center gap-1.5">
                  <span className="text-[#4CC38A] font-medium">
                    {game.precio.toFixed(2)}€
                  </span>
                  {game.precio_original > game.precio && (
                    <span className="text-[#71717A] line-through">
                      {game.precio_original.toFixed(2)}€
                    </span>
                  )}
                </div>
              ) : (
                <span className="text-[#F2F2F4] font-medium">
                  {game.precio.toFixed(2)}€
                </span>
              )}
              {!game.fecha && (
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    game.stock ? "bg-[#4CC38A]" : "bg-[#E5484D]"
                  }`}
                  title={game.stock ? "En stock" : "Sin stock"}
                />
              )}
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
};

export default SuggestionsSlider;
