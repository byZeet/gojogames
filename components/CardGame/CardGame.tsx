"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Heart, ShoppingBag, Check } from "lucide-react";
import { Juego } from "@/types";
import { useStore } from "@/context/StoreContext";

interface CardGameProps {
  initialGames?: Juego[];
}

const CardGame: React.FC<CardGameProps> = ({ initialGames = [] }) => {
  const { addToCart, removeFromCart, isInCart, toggleFavorite, isFavorite } = useStore();

  if (initialGames.length === 0) return null;

  return (
    <section id="tendencias" className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 pt-14 pb-6">
      <div data-reveal-heading className="flex items-end justify-between mb-6">
        <div>
          <h2 className="font-display text-2xl sm:text-[28px] font-medium tracking-[-0.015em] text-[#F2F2F4]">
            Nuevo y tendencias
          </h2>
          <p className="text-sm text-[#71717A] mt-1">
            Los títulos más buscados esta semana
          </p>
        </div>
        <Link
          href="/#ofertas"
          className="hidden sm:inline-flex items-center gap-1.5 text-sm text-[#A1A1AA] hover:text-[#F2F2F4] transition-colors"
        >
          <span>Ver ofertas</span>
          <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
        </Link>
      </div>

      <div
        data-reveal-grid
        className="flex md:grid md:grid-cols-2 lg:grid-cols-4 gap-5 overflow-x-auto md:overflow-visible snap-x snap-mandatory no-scrollbar pb-2 md:pb-0"
      >
        {initialGames.map((juego) => {
          const inCart = isInCart(juego._id);
          const favorite = isFavorite(juego._id);

          return (
            <article
              key={juego._id}
              data-reveal-card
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
                {juego.dlc && (
                  <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-[#111113]/75 backdrop-blur-md border border-white/[0.12] text-[11px] font-mono text-white/80">
                    DLC
                  </span>
                )}
              </Link>

              <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <Link href={`/games/${juego._id}`} className="min-w-0">
                      <h3 className="text-[15px] font-medium text-[#F2F2F4] group-hover:text-white truncate transition-colors">
                        {juego.titulo}
                      </h3>
                    </Link>
                  </div>

                  <p className="text-xs text-[#71717A] truncate">{juego.genero}</p>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-0.5 text-xs">
                    <span
                      className={`inline-flex items-center gap-1.5 ${
                        juego.stock ? "text-[#4CC38A]" : "text-[#E5484D]"
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          juego.stock ? "bg-[#4CC38A]" : "bg-[#E5484D]"
                        }`}
                      />
                      {juego.stock ? "En stock" : "Sin stock"}
                    </span>
                    {juego.demo_disponible && (
                      <span className="text-[#A1A1AA]">Demo disponible</span>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-white/[0.06]">
                  <span className="font-mono text-base font-medium tabular-nums text-[#F2F2F4]">
                    {juego.precio.toFixed(2)}€
                  </span>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => toggleFavorite(juego)}
                      aria-label={
                        favorite
                          ? `Quitar ${juego.titulo} de favoritos`
                          : `Guardar ${juego.titulo} en favoritos`
                      }
                      aria-pressed={favorite}
                      className={`w-8 h-8 rounded-full border flex items-center justify-center transition-colors duration-150 ${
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

                    <button
                      type="button"
                      onClick={() =>
                        inCart ? removeFromCart(juego._id) : addToCart(juego)
                      }
                      disabled={!juego.stock && !inCart}
                      aria-label={
                        inCart
                          ? `Quitar ${juego.titulo} del carrito`
                          : `Añadir ${juego.titulo} al carrito`
                      }
                      className={`h-8 px-3.5 rounded-full border text-xs font-medium flex items-center gap-1.5 transition-colors duration-150 ${
                        inCart
                          ? "bg-[#4CC38A]/15 border-[#4CC38A]/35 text-[#4CC38A]"
                          : !juego.stock
                            ? "bg-[#222226]/50 border-white/[0.05] text-[#71717A] cursor-not-allowed"
                            : "bg-[#222226] border-white/[0.08] text-[#F2F2F4] hover:bg-[#3B82F6] hover:border-[#3B82F6]"
                      }`}
                    >
                      {inCart ? (
                        <>
                          <Check className="w-3.5 h-3.5" strokeWidth={2} />
                          <span>En carrito</span>
                        </>
                      ) : (
                        <>
                          <ShoppingBag className="w-3.5 h-3.5" strokeWidth={1.75} />
                          <span>Añadir</span>
                        </>
                      )}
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

export default CardGame;
