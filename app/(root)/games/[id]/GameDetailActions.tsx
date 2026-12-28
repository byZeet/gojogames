"use client";

import React from "react";
import { ShoppingBag, Check, Heart, Gamepad2 } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { Juego } from "@/types";

interface GameDetailActionsProps {
  game: Juego;
}

export default function GameDetailActions({ game }: GameDetailActionsProps) {
  const { addToCart, removeFromCart, isInCart, toggleFavorite, isFavorite, notify } =
    useStore();

  const inCart = isInCart(game._id);
  const favorite = isFavorite(game._id);

  const handlePlayDemo = () => {
    notify(`Preparando demo de ${game.titulo}`, "info");
  };

  return (
    <div className="space-y-2.5 pt-4 border-t border-white/[0.08]">
      {!game.fecha && (
        <button
          type="button"
          onClick={() => (inCart ? removeFromCart(game._id) : addToCart(game))}
          disabled={!game.stock && !inCart}
          className={`w-full h-11 px-5 rounded-full font-medium text-sm flex items-center justify-center gap-2 transition-colors duration-150 active:scale-[0.98] ${
            inCart
              ? "bg-[#4CC38A]/15 border border-[#4CC38A]/40 text-[#4CC38A] hover:bg-[#4CC38A]/20"
              : game.stock
                ? "bg-[#F2F2F4] hover:bg-white text-[#111113]"
                : "bg-[#222226] text-[#71717A] cursor-not-allowed"
          }`}
        >
          {inCart ? (
            <>
              <Check className="w-4 h-4" strokeWidth={2} />
              <span>En el carrito (quitar)</span>
            </>
          ) : (
            <>
              <ShoppingBag className="w-4 h-4" strokeWidth={1.75} />
              <span>{game.stock ? "Añadir al carrito" : "Sin stock disponible"}</span>
            </>
          )}
        </button>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {game.demo_disponible && (
          <button
            type="button"
            onClick={handlePlayDemo}
            className="h-10 px-4 rounded-full bg-[#222226] hover:bg-[#2A2A30] border border-white/[0.08] text-[#F2F2F4] text-sm font-medium flex items-center justify-center gap-2 transition-colors duration-150"
          >
            <Gamepad2 className="w-4 h-4 text-[#4CC38A]" strokeWidth={1.75} />
            <span>Jugar demo</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => toggleFavorite(game)}
          aria-pressed={favorite}
          className={`h-10 px-4 rounded-full border text-sm font-medium flex items-center justify-center gap-2 transition-colors duration-150 ${
            !game.demo_disponible ? "sm:col-span-2" : ""
          } ${
            favorite
              ? "bg-[#E5484D]/15 border-[#E5484D]/40 text-[#E5484D]"
              : "bg-[#222226] hover:bg-[#2A2A30] border-white/[0.08] text-[#F2F2F4]"
          }`}
        >
          <Heart
            className="w-4 h-4"
            strokeWidth={1.75}
            fill={favorite ? "currentColor" : "none"}
          />
          <span>{favorite ? "En favoritos" : "Guardar en favoritos"}</span>
        </button>
      </div>
    </div>
  );
}
