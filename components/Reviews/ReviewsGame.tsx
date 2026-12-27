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
  relativeTime: string;
  avatar: StaticImageData;
}

const REVIEWS: ReviewItem[] = [
  {
    id: "rev-1",
    author: "DJPalos",
    game: "FIFA 22",
    rating: 4,
    comment: "Clave recibida al instante y sin problemas al activar en la cuenta.",
    date: "Feb 11",
    relativeTime: "hace 42 min",
    avatar: Image2,
  },
  {
    id: "rev-2",
    author: "MrBossFTW",
    game: "Minecraft Edición Microsoft",
    rating: 5,
    comment: "Excelente juego y excelente servicio, volveré a comprar aquí.",
    date: "Feb 10",
    relativeTime: "hace 10 min",
    avatar: Image1,
  },
  {
    id: "rev-3",
    author: "Papimiauw",
    game: "Celeste",
    rating: 5,
    comment: "Como siempre, rápidos y efectivos. Muy recomendable para indies.",
    date: "Mar 4",
    relativeTime: "hace 1 h",
    avatar: Image3,
  },
  {
    id: "rev-4",
    author: "GatoLoko",
    game: "V Rising",
    rating: 4,
    comment: "Buen descuento respecto a otras tiendas y descarga inmediata.",
    date: "Feb 10",
    relativeTime: "hace 33 min",
    avatar: Image4,
  },
  {
    id: "rev-5",
    author: "Requeson221",
    game: "The Witcher 3: Wild Hunt",
    rating: 5,
    comment: "Lo tenía en consola y en PC con los DLC incluidos merece mucho la pena.",
    date: "Feb 16",
    relativeTime: "hace 41 min",
    avatar: Image5,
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

  return (
    <section
      aria-label="Reseñas de la comunidad"
      className="cv-auto w-full border-y border-white/[0.06] bg-[#151518]"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14">
        <div className="mb-6">
          <h2 className="font-display text-2xl sm:text-[28px] font-medium tracking-[-0.015em] text-[#F2F2F4]">
            Reseñas de jugadores
          </h2>
          <p className="text-sm text-[#71717A] mt-1">
            Opiniones verificadas de compras recientes en la tienda
          </p>
        </div>

        <div className="flex lg:grid lg:grid-cols-5 gap-4 overflow-x-auto lg:overflow-visible snap-x snap-mandatory no-scrollbar pb-2 lg:pb-0">
          {REVIEWS.map((review) => {
            const isFollowing = followedAuthors.includes(review.author);
            return (
              <article
                key={review.id}
                className="min-w-[260px] lg:min-w-0 snap-start rounded-2xl bg-[#18181B] border border-white/[0.08] p-4 flex flex-col justify-between gap-4"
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
                    className="flex items-center gap-0.5 text-[#EAB308]"
                    aria-label={`${review.rating} de 5 estrellas`}
                  >
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star
                        key={idx}
                        className={`w-3.5 h-3.5 ${
                          idx < review.rating
                            ? "fill-[#EAB308] text-[#EAB308]"
                            : "text-[#2C2C32]"
                        }`}
                        strokeWidth={1.5}
                      />
                    ))}
                  </div>

                  <p className="text-sm text-[#D4D4D8] leading-relaxed">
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
          })}
        </div>
      </div>
    </section>
  );
};
