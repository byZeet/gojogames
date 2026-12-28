"use client";

import React, { useMemo, useState } from "react";
import { Check, RotateCcw, SlidersHorizontal, Star } from "lucide-react";
import { Juego } from "@/types";
import GameCard from "@/components/GameCard/GameCard";

interface CatalogSectionProps {
  initialGames: Juego[];
}

const CATEGORY_PILLS = [
  "Todos",
  "Ofertas",
  "Acción",
  "Aventura",
  "Rol",
  "Simuladores",
  "Deportes",
  "Carreras",
  "Indie",
  "Estrategia",
];

const FEATURE_FILTERS = [
  { id: "stock", label: "Solo en stock" },
  { id: "oferta", label: "Con descuento" },
  { id: "demo", label: "Demo gratis" },
  { id: "dlc", label: "Incluye DLC" },
] as const;

type FeatureId = (typeof FEATURE_FILTERS)[number]["id"];

export default function CatalogSection({ initialGames }: CatalogSectionProps) {
  const maxCatalogPrice = useMemo(() => {
    const highest = Math.max(...initialGames.map((g) => g.precio), 60);
    return Math.ceil(highest / 5) * 5;
  }, [initialGames]);

  const averagePrice = useMemo(() => {
    if (initialGames.length === 0) return 0;
    const sum = initialGames.reduce((acc, g) => acc + g.precio, 0);
    return Math.round(sum / initialGames.length);
  }, [initialGames]);

  const [selectedCategory, setSelectedCategory] = useState("Todos");
  const [maxPrice, setMaxPrice] = useState(maxCatalogPrice);
  const [minStars, setMinStars] = useState(4);
  const [activeFeatures, setActiveFeatures] = useState<FeatureId[]>([]);
  const [deliveryMode, setDeliveryMode] = useState<"digital" | "ofertas">("digital");
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  const toggleFeature = (id: FeatureId) => {
    setActiveFeatures((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const resetAllFilters = () => {
    setSelectedCategory("Todos");
    setMaxPrice(maxCatalogPrice);
    setMinStars(4);
    setActiveFeatures([]);
    setDeliveryMode("digital");
  };

  const filteredGames = useMemo(() => {
    return initialGames.filter((juego) => {
      if (juego.precio > maxPrice) return false;

      if (deliveryMode === "ofertas" && !juego.oferta_aplicada) return false;

      if (selectedCategory === "Ofertas") {
        if (!juego.oferta_aplicada) return false;
      } else if (selectedCategory !== "Todos") {
        const normalize = (s: string) =>
          s
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "");
        const genreNorm = normalize(juego.genero);
        const catNorm = normalize(selectedCategory);
        const matchesRol =
          catNorm === "rol" && (genreNorm.includes("rol") || genreNorm.includes("rpg"));
        if (!matchesRol && !genreNorm.includes(catNorm)) return false;
      }

      if (activeFeatures.includes("stock") && !juego.stock) return false;
      if (activeFeatures.includes("oferta") && !juego.oferta_aplicada) return false;
      if (activeFeatures.includes("demo") && !juego.demo_disponible) return false;
      if (activeFeatures.includes("dlc") && !juego.dlc) return false;

      return true;
    });
  }, [initialGames, maxPrice, deliveryMode, selectedCategory, activeFeatures]);

  // Build normalized histogram points for the price range graphic
  const histogramPath = useMemo(() => {
    const bins = 8;
    const counts = Array.from({ length: bins }, () => 0);
    initialGames.forEach((g) => {
      const idx = Math.min(
        bins - 1,
        Math.floor((g.precio / Math.max(1, maxCatalogPrice)) * bins)
      );
      counts[idx] += 1;
    });
    const maxCount = Math.max(...counts, 1);
    const width = 220;
    const height = 54;
    const step = width / (bins - 1);

    const points = counts.map((c, i) => {
      const x = Math.round(i * step);
      const y = Math.round(height - (c / maxCount) * (height - 8) - 4);
      return `${x},${y}`;
    });

    return `M0,${height} L${points.join(" L")} L${width},${height} Z`;
  }, [initialGames, maxCatalogPrice]);

  if (initialGames.length === 0) return null;

  return (
    <section
      id="tendencias"
      className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 pt-10 pb-12"
    >
      {/* Header + mobile filter toggle */}
      <div
        data-reveal-heading
        className="flex flex-wrap items-end justify-between gap-4 mb-6"
      >
        <div>
          <h2 className="font-display text-2xl sm:text-[30px] font-medium tracking-[-0.015em] text-[#F2F2F4]">
            Nuevo y tendencias
          </h2>
          <p className="text-sm text-[#71717A] mt-1">
            Filtra por género, precio o disponibilidad en tiempo real
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowMobileFilters((prev) => !prev)}
          className="lg:hidden h-10 px-4 rounded-full bg-[#18181B] border border-white/[0.1] text-sm text-[#F2F2F4] inline-flex items-center gap-2"
        >
          <SlidersHorizontal className="w-4 h-4 text-[#3B82F6]" strokeWidth={1.75} />
          <span>{showMobileFilters ? "Ocultar filtros" : "Filtros"}</span>
        </button>
      </div>

      {/* Top horizontal pill categories bar (matching reference) */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-4 mb-4">
        {CATEGORY_PILLS.map((pill) => {
          const active = selectedCategory === pill;
          return (
            <button
              key={pill}
              type="button"
              onClick={() => setSelectedCategory(pill)}
              className={`h-9 px-4 rounded-full text-sm font-medium shrink-0 transition-colors duration-150 ${
                active
                  ? "bg-[#3B82F6] text-white shadow-sm"
                  : "bg-[#18181B] hover:bg-[#222226] border border-white/[0.08] text-[#A1A1AA] hover:text-white"
              }`}
            >
              {pill}
            </button>
          );
        })}
      </div>

      {/* Main 2-column storefront: left filter cards + right 3-col product grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Filter Sidebar */}
        <aside
          className={`lg:col-span-3 space-y-4 ${
            showMobileFilters ? "block" : "hidden lg:block"
          }`}
          aria-label="Filtros del catálogo"
        >
          {/* Price Range Card with histogram */}
          <div className="rounded-[22px] bg-[#18181B] border border-white/[0.08] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-medium text-[#F2F2F4]">Rango de precio</h3>
              <button
                type="button"
                onClick={() => setMaxPrice(maxCatalogPrice)}
                className="text-xs text-[#71717A] hover:text-white transition-colors"
              >
                Reset
              </button>
            </div>
            <p className="text-xs text-[#71717A] font-mono tabular-nums">
              Precio medio: {averagePrice}€
            </p>

            {/* Area distribution chart */}
            <div className="relative pt-2">
              <svg
                viewBox="0 0 220 54"
                className="w-full h-14 overflow-visible"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="priceHistGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.45" />
                    <stop offset="100%" stopColor="#3B82F6" stopOpacity="0.04" />
                  </linearGradient>
                </defs>
                <path d={histogramPath} fill="url(#priceHistGrad)" />
              </svg>

              <div className="flex items-center justify-between -mt-3 mb-2">
                <span className="px-2.5 py-0.5 rounded-full bg-[#111113] border border-white/[0.12] font-mono text-xs text-white tabular-nums">
                  0€
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-[#3B82F6] font-mono text-xs text-white font-medium tabular-nums">
                  {maxPrice}€
                </span>
              </div>

              <input
                type="range"
                min={10}
                max={maxCatalogPrice}
                step={5}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                aria-label="Precio máximo"
                className="w-full accent-[#3B82F6] cursor-pointer h-1.5 rounded-full bg-[#222226]"
              />
            </div>
          </div>

          {/* Star Rating Card */}
          <div className="rounded-[22px] bg-[#18181B] border border-white/[0.08] p-4 space-y-2.5">
            <h3 className="text-sm font-medium text-[#F2F2F4]">Valoración</h3>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setMinStars(star)}
                    aria-label={`${star} estrellas o más`}
                    className="p-0.5 transition-transform hover:scale-110"
                  >
                    <Star
                      className={`w-4 h-4 ${
                        star <= minStars
                          ? "fill-[#FACC15] text-[#FACC15]"
                          : "text-[#32323A]"
                      }`}
                      strokeWidth={1.5}
                    />
                  </button>
                ))}
              </div>
              <span className="text-xs text-[#A1A1AA] font-mono tabular-nums">
                {minStars}★ o más
              </span>
            </div>
          </div>

          {/* Features Checklist Card (mirrors Brand card) */}
          <div className="rounded-[22px] bg-[#18181B] border border-white/[0.08] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-medium text-[#F2F2F4]">Características</h3>
              <button
                type="button"
                onClick={() => setActiveFeatures([])}
                className="text-xs text-[#71717A] hover:text-white transition-colors"
              >
                Reset
              </button>
            </div>

            <div className="space-y-2.5">
              {FEATURE_FILTERS.map((feature) => {
                const checked = activeFeatures.includes(feature.id);
                return (
                  <button
                    key={feature.id}
                    type="button"
                    onClick={() => toggleFeature(feature.id)}
                    className="w-full flex items-center justify-between text-left group"
                  >
                    <span className="text-sm text-[#D4D4D8] group-hover:text-white transition-colors">
                      {feature.label}
                    </span>
                    <span
                      className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${
                        checked
                          ? "bg-[#3B82F6] border-[#3B82F6] text-white"
                          : "bg-transparent border-white/[0.18] group-hover:border-[#3B82F6]/60"
                      }`}
                    >
                      {checked && <Check className="w-3.5 h-3.5" strokeWidth={2.5} />}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Segmented Pill Toggle Card (mirrors Delivery Options) */}
          <div className="rounded-[22px] bg-[#18181B] border border-white/[0.08] p-4 space-y-3">
            <h3 className="text-sm font-medium text-[#F2F2F4]">Tipo de edición</h3>
            <div className="grid grid-cols-2 p-1 rounded-full bg-[#111113] border border-white/[0.08]">
              <button
                type="button"
                onClick={() => setDeliveryMode("digital")}
                className={`h-9 rounded-full text-xs font-medium transition-colors ${
                  deliveryMode === "digital"
                    ? "bg-[#3B82F6] text-white"
                    : "text-[#A1A1AA] hover:text-white"
                }`}
              >
                Todos
              </button>
              <button
                type="button"
                onClick={() => setDeliveryMode("ofertas")}
                className={`h-9 rounded-full text-xs font-medium transition-colors ${
                  deliveryMode === "ofertas"
                    ? "bg-[#3B82F6] text-white"
                    : "text-[#A1A1AA] hover:text-white"
                }`}
              >
                En oferta
              </button>
            </div>
          </div>
        </aside>

        {/* Right 3-column Product Grid */}
        <div className="lg:col-span-9">
          {filteredGames.length === 0 ? (
            <div className="rounded-[24px] bg-[#18181B] border border-white/[0.08] p-12 text-center space-y-4">
              <p className="text-base font-medium text-[#F2F2F4]">
                No hay juegos con esos filtros
              </p>
              <p className="text-sm text-[#71717A]">
                Prueba subiendo el rango de precio o seleccionando otra categoría.
              </p>
              <button
                type="button"
                onClick={resetAllFilters}
                className="h-10 px-5 rounded-full bg-[#3B82F6] hover:bg-[#2563EB] text-white text-sm font-medium inline-flex items-center gap-2 transition-colors"
              >
                <RotateCcw className="w-4 h-4" strokeWidth={1.75} />
                <span>Restablecer filtros</span>
              </button>
            </div>
          ) : (
            <div
              data-reveal-grid
              className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5"
            >
              {filteredGames.map((juego, idx) => (
                <GameCard
                  key={juego._id}
                  juego={juego}
                  highlightTag={idx === 0 ? "Top ventas" : undefined}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
