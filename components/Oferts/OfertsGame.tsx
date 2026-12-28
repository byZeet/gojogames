"use client";

import React from "react";
import { Juego } from "@/types";
import GameCard from "@/components/GameCard/GameCard";

interface OfertsGameProps {
  initialGames?: Juego[];
}

const OfertsGame: React.FC<OfertsGameProps> = ({ initialGames = [] }) => {
  if (initialGames.length === 0) return null;

  return (
    <section
      id="ofertas"
      className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-12"
    >
      <div data-reveal-heading className="flex items-end justify-between mb-6">
        <div>
          <h2 className="font-display text-2xl sm:text-[28px] font-medium tracking-[-0.015em] text-[#F2F2F4]">
            Ofertas activas
          </h2>
          <p className="text-sm text-[#71717A] mt-1">
            Descuentos por tiempo limitado con entrega inmediata
          </p>
        </div>
      </div>

      <div
        data-reveal-grid
        className="flex md:grid md:grid-cols-2 lg:grid-cols-4 gap-5 overflow-x-auto md:overflow-visible snap-x snap-mandatory no-scrollbar pb-2 md:pb-0"
      >
        {initialGames.map((juego) => (
          <div
            key={juego._id}
            className="min-w-[272px] sm:min-w-[300px] md:min-w-0 snap-start"
          >
            <GameCard juego={juego} />
          </div>
        ))}
      </div>
    </section>
  );
};

export default OfertsGame;
