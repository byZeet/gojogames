import React from "react";
import { Slider } from "@/components/Slider/Slider";
import CatalogSection from "@/components/CatalogSection/CatalogSection";
import { CardCategory } from "@/components/CardCategory/CardCategory";
import OfertsGame from "@/components/Oferts/OfertsGame";
import { ReviewsGame } from "@/components/Reviews/ReviewsGame";
import NextLaunchGame from "@/components/NextLaunch/NextLaunchGame";
import { Betagames } from "@/components/BetaGames/BetaGames";
import HomeScrollAnimations from "@/components/Motion/HomeScrollAnimations";
import {
  getJuegos,
  getJuegosOferta,
  getJuegosProximos,
} from "@/lib/actions/juegos.actions";

export const revalidate = 60;

export default async function Home() {
  const [juegos, juegosOferta, juegosProximos] = await Promise.all([
    getJuegos(),
    getJuegosOferta(),
    getJuegosProximos(),
  ]);

  const featuredGame = juegos[0] ?? juegosOferta[0] ?? null;

  return (
    <HomeScrollAnimations>
      <main className="w-full min-h-screen">
        <Slider featuredGame={featuredGame} />
        <CatalogSection initialGames={juegos} />
        <OfertsGame initialGames={juegosOferta} />
        <ReviewsGame />
        <NextLaunchGame initialGames={juegosProximos} />
        <Betagames />
        <CardCategory />
      </main>
    </HomeScrollAnimations>
  );
}
