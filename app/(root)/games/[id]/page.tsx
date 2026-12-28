import React, { cache } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft, Calendar, Clock } from "lucide-react";
import { getJuegoById, getJuegosSugeridos } from "@/lib/actions/juegos.actions";
import SuggestionsSlider from "@/components/SuggestionsSlider/SuggestionsSlider";
import GameDetailActions from "./GameDetailActions";
import GameDetailGallery from "./GameDetailGallery";

const getCachedGame = cache(async (id: string) => getJuegoById(id));

interface GamePageProps {
  params: {
    id: string;
  };
}

export async function generateMetadata({ params }: GamePageProps): Promise<Metadata> {
  const game = await getCachedGame(params.id);
  if (!game) {
    return {
      title: "Juego no encontrado",
    };
  }

  const discount =
    game.oferta_aplicada && game.precio_original > 0
      ? Math.round(((game.precio_original - game.precio) / game.precio_original) * 100)
      : 0;

  const title =
    discount > 0 ? `Ahorra un ${discount}% en ${game.titulo}` : game.titulo;

  return {
    title,
    description: game.descripcion,
  };
}

export default async function GamePage({ params }: GamePageProps) {
  const game = await getCachedGame(params.id);

  if (!game) {
    notFound();
  }

  const suggestedGames = await getJuegosSugeridos(game._id, 12);

  return (
    <main className="min-h-screen bg-[#111113] text-[#F2F2F4] pt-24 pb-16 px-4 sm:px-6 lg:px-10">
      <div className="max-w-[1280px] mx-auto space-y-8">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-2 h-9 px-4 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.1] text-sm text-[#D4D4D8] hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={1.75} />
            <span>Volver a la tienda</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 p-5 sm:p-6 rounded-2xl bg-[#18181B] border border-white/[0.08]">
          <div className="lg:col-span-7">
            <GameDetailGallery
              title={game.titulo}
              mainImage={game.foto}
              screenshots={game.imagenes}
            />
          </div>

          <div className="lg:col-span-5 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div>
                <p className="text-xs font-mono text-[#71717A]">{game.genero}</p>
                <h1 className="font-display text-2xl sm:text-3xl font-medium tracking-[-0.02em] text-[#F2F2F4] mt-1">
                  {game.titulo}
                </h1>
              </div>

              {game.fecha ? (
                <div className="flex items-center gap-2 text-sm font-mono text-[#EAB308]">
                  <Calendar className="w-4 h-4" strokeWidth={1.75} />
                  <span>Lanzamiento: {game.fecha}</span>
                </div>
              ) : game.oferta_aplicada ? (
                <div className="flex items-baseline flex-wrap gap-2.5 font-mono tabular-nums">
                  <span className="text-3xl font-medium text-[#4CC38A]">
                    {game.precio.toFixed(2)}€
                  </span>
                  {game.precio_original > game.precio && (
                    <span className="text-base text-[#71717A] line-through">
                      {game.precio_original.toFixed(2)}€
                    </span>
                  )}
                  <span className="px-2 py-0.5 rounded-md bg-[#3B82F6] text-white text-xs font-medium">
                    -{game.oferta_aplicada}%
                  </span>
                  {game.tiempo_restante && (
                    <span className="inline-flex items-center gap-1 text-xs text-[#EAB308]">
                      <Clock className="w-3.5 h-3.5" strokeWidth={1.75} />
                      {game.tiempo_restante}
                    </span>
                  )}
                </div>
              ) : (
                <p className="font-mono text-3xl font-medium tabular-nums text-[#F2F2F4]">
                  {game.precio.toFixed(2)}€
                </p>
              )}

              <div className="flex flex-wrap items-center gap-2 text-xs">
                {!game.fecha && (
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border ${
                      game.stock
                        ? "bg-[#4CC38A]/10 border-[#4CC38A]/25 text-[#4CC38A]"
                        : "bg-[#E5484D]/10 border-[#E5484D]/25 text-[#E5484D]"
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        game.stock ? "bg-[#4CC38A]" : "bg-[#E5484D]"
                      }`}
                    />
                    {game.stock ? "En stock" : "Sin stock"}
                  </span>
                )}
                {game.demo_disponible && (
                  <span className="px-2.5 py-1 rounded-md bg-[#222226] border border-white/[0.08] text-[#D4D4D8]">
                    Demo disponible
                  </span>
                )}
                {game.dlc && (
                  <span className="px-2.5 py-1 rounded-md bg-[#222226] border border-white/[0.08] text-[#D4D4D8]">
                    DLC disponible
                  </span>
                )}
              </div>

              <div className="pt-2 space-y-1.5">
                <h2 className="text-sm font-medium text-[#F2F2F4]">Acerca de</h2>
                <p className="text-sm text-[#A1A1AA] leading-relaxed">
                  {game.descripcion || "Sin descripción disponible."}
                </p>
              </div>
            </div>

            <GameDetailActions game={game} />
          </div>
        </div>

        {suggestedGames.length > 0 && (
          <section className="pt-4 space-y-4">
            <h2 className="font-display text-xl font-medium text-[#F2F2F4]">
              También te puede interesar
            </h2>
            <SuggestionsSlider games={suggestedGames} />
          </section>
        )}
      </div>
    </main>
  );
}
