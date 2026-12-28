"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { Heart, ShoppingBag, Check, Star, Clock } from "lucide-react";
import { Juego } from "@/types";
import { useStore } from "@/context/StoreContext";
import Avatar1 from "../../public/assets/img/Card_Image_1.webp";
import Avatar2 from "../../public/assets/img/Card_Image_2.webp";
import Avatar3 from "../../public/assets/img/Card_Image_3.webp";
import Avatar4 from "../../public/assets/img/Card_Image_4.webp";

interface GameCardProps {
  juego: Juego;
  highlightTag?: string;
}

const LIVE_BUBBLES = [
  { avatar: Avatar1, rating: "4.9/5", left: "10%", driftX: 8 },
  { avatar: Avatar2, rating: "5/5", left: "50%", driftX: -10 },
  { avatar: Avatar3, rating: "4.8/5", left: "22%", driftX: 12 },
  { avatar: Avatar4, rating: "4.9/5", left: "54%", driftX: -8 },
];

export default function GameCard({ juego, highlightTag }: GameCardProps) {
  const { addToCart, removeFromCart, isInCart, toggleFavorite, isFavorite } = useStore();
  const [liveBurst, setLiveBurst] = useState<"favorite" | "cart" | null>(null);
  const [burstKey, setBurstKey] = useState(0);
  const overlayRef = useRef<HTMLDivElement>(null);

  const inCart = isInCart(juego._id);
  const favorite = isFavorite(juego._id);
  const hasDiscount = Boolean(
    juego.oferta_aplicada > 0 && juego.precio_original > juego.precio
  );

  const triggerBurst = (type: "favorite" | "cart") => {
    setLiveBurst(type);
    setBurstKey((k) => k + 1);
  };

  const handleToggleFavorite = () => {
    const willBeFavorite = !favorite;
    toggleFavorite(juego);
    if (willBeFavorite) {
      triggerBurst("favorite");
    }
  };

  const handleToggleCart = () => {
    if (inCart) {
      removeFromCart(juego._id);
    } else {
      addToCart(juego);
      if (juego.stock) {
        triggerBurst("cart");
      }
    }
  };

  useEffect(() => {
    if (!liveBurst || !overlayRef.current) return;

    const overlay = overlayRef.current;
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion) {
      const t = setTimeout(() => setLiveBurst(null), 1200);
      return () => clearTimeout(t);
    }

    const ctx = gsap.context(() => {
      const bubbles = overlay.querySelectorAll<HTMLElement>("[data-live-bubble]");
      const bgLayer = overlay.querySelector<HTMLElement>("[data-live-bg]");
      const tl = gsap.timeline({
        onComplete: () => setLiveBurst(null),
      });

      tl.fromTo(
        overlay,
        { opacity: 0 },
        { opacity: 1, duration: 0.22, ease: "power2.out" },
        0
      );

      if (bgLayer) {
        tl.fromTo(
          bgLayer,
          { scale: 1.08 },
          { scale: 1.0, duration: 0.6, ease: "power2.out" },
          0
        );
      }

      bubbles.forEach((bubble, idx) => {
        const driftX = LIVE_BUBBLES[idx]?.driftX ?? 8;
        const startAt = 0.08 + idx * 0.22;

        tl.fromTo(
          bubble,
          { y: 60, x: 0, opacity: 0, scale: 0.72 },
          {
            y: -15,
            x: driftX * 0.5,
            opacity: 1,
            scale: 1,
            duration: 0.45,
            ease: "power2.out",
          },
          startAt
        ).to(
          bubble,
          {
            y: -115,
            x: driftX,
            opacity: 0,
            scale: 0.92,
            duration: 0.95,
            ease: "power1.in",
          },
          startAt + 0.4
        );
      });

      // Smooth fade back to normal card around 2.0s total
      tl.to(
        overlay,
        { opacity: 0, duration: 0.3, ease: "power2.inOut" },
        1.72
      );
    }, overlay);

    return () => ctx.revert();
  }, [liveBurst, burstKey]);

  // Determine floating pill badge on the image-body seam
  const pillLabel =
    highlightTag ||
    (!juego.stock
      ? "Sin stock"
      : hasDiscount
        ? `-${juego.oferta_aplicada}% oferta`
        : juego.demo_disponible
          ? "Demo gratis"
          : null);

  const pillStyle =
    highlightTag === "Top ventas"
      ? "bg-[#FACC15] text-[#111113]"
      : !juego.stock
        ? "bg-[#E5484D] text-white"
        : hasDiscount
          ? "bg-[#3B82F6] text-white"
          : "bg-[#222228] text-[#D4D4D8] border border-white/[0.12]";

  return (
    <article
      data-reveal-card
      className="group relative rounded-[24px] bg-[#18181B] border border-white/[0.08] hover:border-[#3B82F6]/45 overflow-hidden flex flex-col transition-colors duration-200"
    >
      {/* Top artwork + floating circular favorite button */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#202025]">
        <Link href={`/games/${juego._id}`} className="block w-full h-full">
          <Image
            src={juego.foto}
            alt={juego.titulo}
            fill
            sizes="(max-width: 640px) 92vw, (max-width: 1280px) 46vw, 30vw"
            className="object-cover transition-transform duration-300 ease-smooth group-hover:scale-[1.04]"
          />
        </Link>

        {juego.tiempo_restante && (
          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#111113]/75 backdrop-blur-md border border-white/[0.12] text-[11px] font-mono tabular-nums text-[#FACC15] inline-flex items-center gap-1">
            <Clock className="w-3 h-3" strokeWidth={1.75} />
            {juego.tiempo_restante}
          </span>
        )}

        <button
          type="button"
          onClick={handleToggleFavorite}
          aria-label={
            favorite
              ? `Quitar ${juego.titulo} de favoritos`
              : `Guardar ${juego.titulo} en favoritos`
          }
          aria-pressed={favorite}
          className={`absolute top-3 right-3 z-20 w-9 h-9 rounded-full backdrop-blur-md border flex items-center justify-center transition-colors duration-150 ${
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

      {/* Centered floating badge on seam */}
      <div className="relative z-10 -mt-3.5 h-7 flex items-center justify-center px-3">
        {pillLabel && (
          <span
            className={`px-3.5 py-1 rounded-full text-xs font-medium shadow-md tracking-[0.01em] ${pillStyle}`}
          >
            {pillLabel}
          </span>
        )}
      </div>

      {/* Centered title + iconic outlined pill cart/price button */}
      <div className="px-4 pt-2 pb-5 flex-1 flex flex-col items-center text-center justify-between gap-3">
        <div className="w-full space-y-1">
          <h3 className="text-[15px] font-medium text-[#F2F2F4] truncate">
            {juego.titulo}
          </h3>
          <p className="text-xs text-[#71717A] truncate">
            {juego.genero}
            {juego.dlc ? " · DLC" : ""}
          </p>
        </div>

        <div className="flex items-center justify-center gap-2.5 pt-1">
          {hasDiscount && (
            <span className="font-mono text-xs text-[#71717A] line-through tabular-nums">
              {juego.precio_original.toFixed(2)}€
            </span>
          )}

          <button
            type="button"
            onClick={handleToggleCart}
            disabled={!juego.stock && !inCart}
            aria-label={
              inCart
                ? `Quitar ${juego.titulo} del carrito`
                : `Añadir ${juego.titulo} al carrito por ${juego.precio.toFixed(2)}€`
            }
            className={`h-10 px-5 rounded-full border-2 font-mono text-sm font-medium tabular-nums inline-flex items-center gap-2 transition-colors duration-150 active:scale-[0.97] ${
              inCart
                ? "bg-[#3B82F6] border-[#3B82F6] text-white"
                : !juego.stock
                  ? "bg-transparent border-white/[0.1] text-[#71717A] cursor-not-allowed"
                  : "bg-transparent border-[#3B82F6]/75 hover:bg-[#3B82F6] hover:border-[#3B82F6] text-[#93C5FD] hover:text-white"
            }`}
          >
            {inCart ? (
              <>
                <Check className="w-4 h-4" strokeWidth={2.2} />
                <span>En carrito</span>
              </>
            ) : (
              <>
                <ShoppingBag className="w-4 h-4" strokeWidth={1.85} />
                <span>{juego.precio.toFixed(2)}€</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* 2-second Live Spotlight Burst Overlay when added to Favorites or Cart */}
      {liveBurst && (
        <div
          key={burstKey}
          ref={overlayRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-30 rounded-[24px] overflow-hidden flex flex-col justify-between bg-[#141628]"
        >
          <div data-live-bg className="absolute inset-0">
            <Image
              src={juego.foto}
              alt=""
              fill
              sizes="(max-width: 640px) 92vw, 30vw"
              className="object-cover"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(180deg, rgba(37,99,235,0.38) 0%, rgba(17,19,35,0.48) 48%, rgba(23,37,84,0.94) 100%)",
              }}
            />
          </div>

          {/* Top status badge + glowing heart/check indicator */}
          <div className="relative z-10 p-3.5 flex items-center justify-between">
            <span className="px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-[11px] font-medium text-white inline-flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#4CC38A]" />
              {liveBurst === "favorite" ? "Añadido a favoritos" : "Añadido al carrito"}
            </span>
            <span className="w-9 h-9 rounded-full bg-white text-[#3B82F6] flex items-center justify-center shadow-md">
              {liveBurst === "favorite" ? (
                <Heart className="w-4 h-4 fill-current" strokeWidth={2} />
              ) : (
                <Check className="w-4 h-4" strokeWidth={2.5} />
              )}
            </span>
          </div>

          {/* Floating live-stream style rating bubbles */}
          <div className="relative z-10 flex-1 overflow-hidden">
            {LIVE_BUBBLES.map((bubble, idx) => (
              <div
                key={idx}
                data-live-bubble
                style={{ left: bubble.left, bottom: "10%" }}
                className="absolute inline-flex items-center gap-1.5 pl-1 pr-2.5 py-1 rounded-full bg-[#111113]/80 backdrop-blur-md border border-white/[0.2] shadow-lg will-change-transform"
              >
                <Image
                  src={bubble.avatar}
                  alt=""
                  width={20}
                  height={20}
                  className="w-5 h-5 rounded-full object-cover"
                />
                <span className="font-mono text-xs font-medium text-white tabular-nums">
                  {bubble.rating}
                </span>
                <Star className="w-3 h-3 fill-[#FACC15] text-[#FACC15]" strokeWidth={1.5} />
              </div>
            ))}
          </div>

          {/* Bottom title + glass price pill */}
          <div className="relative z-10 px-4 pb-5 pt-2 text-center space-y-2.5">
            <p className="font-display text-base font-medium text-white truncate drop-shadow-sm">
              {juego.titulo}
            </p>
            <div className="inline-flex h-10 px-5 rounded-full border-2 border-white/85 bg-white/15 backdrop-blur-md text-white font-mono text-sm font-medium tabular-nums items-center gap-2">
              {liveBurst === "favorite" ? (
                <>
                  <Heart className="w-4 h-4 fill-current" strokeWidth={2} />
                  <span>{juego.precio.toFixed(2)}€</span>
                </>
              ) : (
                <>
                  <Check className="w-4 h-4" strokeWidth={2.2} />
                  <span>En carrito</span>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </article>
  );
}
