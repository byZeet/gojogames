"use client";

import React, { useState } from "react";
import Image, { StaticImageData } from "next/image";
import { Share2, Star } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import Image1 from "../../public/assets/img/Card_Image_1.webp";
import Image2 from "../../public/assets/img/Card_Image_2.webp";
import Image3 from "../../public/assets/img/Card_Image_3.webp";
import Image4 from "../../public/assets/img/Card_Image_4.webp";
import Image5 from "../../public/assets/img/Card_Image_5.webp";

interface ReviewItem {
  id: string;
  author: string;
  game: string;
  rating: number;
  comment: string;
  date: string;
  avatar: StaticImageData;
}

const REVIEWS: ReviewItem[] = [
  {
    id: "rev-1",
    author: "DJPalos",
    game: "EA SPORTS FC 27",
    rating: 4,
    comment: "Clave recibida al instante y sin problemas al activar en la cuenta.",
    date: "Feb 11",
    avatar: Image2,
  },
  {
    id: "rev-2",
    author: "MrBossFTW",
    game: "Baldur's Gate 3",
    rating: 5,
    comment: "Excelente juego y excelente servicio, volveré a comprar aquí.",
    date: "Feb 10",
    avatar: Image1,
  },
  {
    id: "rev-3",
    author: "Papimiauw",
    game: "ELDEN RING",
    rating: 5,
    comment: "Como siempre, rápidos y efectivos. Muy recomendable para PC.",
    date: "Mar 4",
    avatar: Image3,
  },
  {
    id: "rev-4",
    author: "GatoLoko",
    game: "Cyberpunk 2077",
    rating: 5,
    comment: "Buen descuento respecto a otras tiendas y descarga inmediata.",
    date: "Feb 10",
    avatar: Image4,
  },
  {
    id: "rev-5",
    author: "Requeson221",
    game: "Red Dead Redemption 2",
    rating: 5,
    comment: "Lo tenía en consola y en PC con ese descuento merece muchísimo la pena.",
    date: "Feb 16",
    avatar: Image5,
  },
  {
    id: "rev-6",
    author: "KuroNeko",
    game: "Sons Of The Forest",
    rating: 5,
    comment: "Lo pillamos 4 amigos para jugar en coop y nos llegaron todas las claves al segundo.",
    date: "Mar 9",
    avatar: Image1,
  },
  {
    id: "rev-7",
    author: "VexGaming",
    game: "Rust",
    rating: 4,
    comment: "Precio imbatible en oferta flash y factura en PDF al instante.",
    date: "Mar 12",
    avatar: Image3,
  },
];

export const ReviewsGame = () => {
  const { notify } = useStore();
  const [followedAuthors, setFollowedAuthors] = useState<string[]>([]);

  const toggleFollow = (author: string) => {
    setFollowedAuthors((prev) => {
      const following = prev.includes(author);
      notify(
        following ? `Has dejado de seguir a ${author}` : `Ahora sigues a ${author}`,
        following ? "info" : "success"
      );
      return following
        ? prev.filter((name) => name !== author)
        : [...prev, author];
    });
  };

  const handleShare = async (review: ReviewItem) => {
    const shareText = `${review.author} sobre ${review.game}: "${review.comment}"`;
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareText);
        notify("Reseña copiada al portapapeles", "success");
        return;
      }
    } catch {
      // Fallback
    }
    notify("Reseña lista para compartir", "info");
  };

  const renderCard = (review: ReviewItem, duplicateKey: string) => {
    const isFollowing = followedAuthors.includes(review.author);
    return (
      <article
        key={duplicateKey}
        className="w-[310px] sm:w-[330px] shrink-0 rounded-[22px] bg-[#18181B] border border-white/[0.08] hover:border-[#3B82F6]/40 p-5 flex flex-col justify-between gap-4 transition-colors duration-200"
      >
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <Image
              src={review.avatar}
              alt={review.author}
              width={40}
              height={40}
              className="rounded-full object-cover w-10 h-10 shrink-0 border border-white/[0.08]"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-medium text-[#F2F2F4] truncate">
                  {review.author}
                </p>
                <button
                  type="button"
                  onClick={() => toggleFollow(review.author)}
                  className={`text-xs transition-colors shrink-0 ${
                    isFollowing
                      ? "text-[#4CC38A]"
                      : "text-[#71717A] hover:text-[#F2F2F4]"
                  }`}
                >
                  {isFollowing ? "Siguiendo" : "Seguir"}
                </button>
              </div>
              <p className="text-xs text-[#71717A] truncate">{review.game}</p>
            </div>
          </div>

          <div
            className="flex items-center gap-0.5 text-[#FACC15]"
            aria-label={`${review.rating} de 5 estrellas`}
          >
            {Array.from({ length: 5 }).map((_, idx) => (
              <Star
                key={idx}
                className={`w-3.5 h-3.5 ${
                  idx < review.rating
                    ? "fill-[#FACC15] text-[#FACC15]"
                    : "text-[#2C2C32]"
                }`}
                strokeWidth={1.5}
              />
            ))}
          </div>

          <p className="text-sm text-[#D4D4D8] leading-relaxed line-clamp-3">
            {review.comment}
          </p>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-white/[0.06] text-xs text-[#71717A]">
          <button
            type="button"
            onClick={() => handleShare(review)}
            className="inline-flex items-center gap-1.5 hover:text-[#F2F2F4] transition-colors"
          >
            <Share2 className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span>Compartir</span>
          </button>
          <span className="font-mono tabular-nums">{review.date}</span>
        </div>
      </article>
    );
  };

  return (
    <section
      aria-label="Reseñas de la comunidad"
      className="w-full border-y border-white/[0.06] bg-[#151518] py-14 overflow-hidden"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 mb-8">
        <div data-reveal-heading>
          <h2 className="font-display text-2xl sm:text-[28px] font-medium tracking-[-0.015em] text-[#F2F2F4]">
            Reseñas de jugadores
          </h2>
          <p className="text-sm text-[#71717A] mt-1">
            Opiniones verificadas en directo — pasa el ratón para pausar
          </p>
        </div>
      </div>

      {/* Ruleta infinita horizontal con desvanecimiento lateral suave */}
      <div className="relative w-full overflow-hidden">
        <div
          className="pointer-events-none absolute inset-y-0 left-0 w-16 sm:w-28 z-10"
          style={{
            background: "linear-gradient(90deg, #151518 0%, transparent 100%)",
          }}
        />
        <div
          className="pointer-events-none absolute inset-y-0 right-0 w-16 sm:w-28 z-10"
          style={{
            background: "linear-gradient(270deg, #151518 0%, transparent 100%)",
          }}
        />

        <div className="reviews-marquee flex w-max hover:[animation-play-state:paused]">
          <div className="flex gap-5 pr-5 shrink-0">
            {REVIEWS.map((review) => renderCard(review, `a-${review.id}`))}
          </div>
          <div className="flex gap-5 pr-5 shrink-0" aria-hidden="true">
            {REVIEWS.map((review) => renderCard(review, `b-${review.id}`))}
          </div>
        </div>
      </div>
    </section>
  );
};
