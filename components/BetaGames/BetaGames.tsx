"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { X, ArrowRight, CheckCircle2, Loader2 } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import controllerblack from "../../public/assets/img/controllerblack.webp";
import controllerwhite from "../../public/assets/img/controllerwhite.webp";
import gojogameslogo from "../../public/assets/img/gojogameslogo.svg";

const AVAILABLE_BETAS = [
  { name: "Hades II", developer: "Supergiant Games", publisher: "Supergiant Games" },
  { name: "Manor Lords", developer: "Slavic Magic", publisher: "Hooded Horse" },
  { name: "The Finals", developer: "Embark Studios", publisher: "Embark Studios" },
];

export const Betagames = () => {
  const { notify } = useStore();
  const [showPopup, setShowPopup] = useState(false);
  const [userId, setUserId] = useState("");
  const [email, setEmail] = useState("");
  const [betaCode, setBetaCode] = useState("");
  const [showLoader, setShowLoader] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    document.body.style.overflow = showPopup ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [showPopup]);

  useEffect(() => {
    const timers = timersRef.current;
    return () => timers.forEach((t) => clearTimeout(t));
  }, []);

  const handleClose = () => {
    setShowPopup(false);
    setSubmitted(false);
    setShowLoader(false);
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setShowLoader(true);

    const t1 = setTimeout(() => {
      setShowLoader(false);
      setSubmitted(true);
      notify(`Solicitud registrada para la beta de ${betaCode}`, "success");

      const t2 = setTimeout(() => {
        setSubmitted(false);
        setUserId("");
        setEmail("");
        setBetaCode("");
        setShowPopup(false);
      }, 1400);
      timersRef.current.push(t2);
    }, 400);

    timersRef.current.push(t1);
  };

  return (
    <section
      id="beta"
      data-beta-section
      className="relative w-full bg-[#17171B] border-y border-white/[0.07] my-24 lg:my-28 overflow-visible"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10 lg:py-0 overflow-visible">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:min-h-[320px] overflow-visible">
          {/* Mandos grandes sobresaliendo por arriba y por abajo del banner */}
          <div className="lg:col-span-6 relative flex items-center justify-center min-h-[210px] sm:min-h-[260px] lg:min-h-[320px] overflow-visible">
            <div
              data-controller-parallax="black"
              className="relative z-10 w-[195px] sm:w-[250px] lg:w-[310px] -mb-6 sm:-mb-10 lg:-mb-14 -mr-6 sm:-mr-10 will-change-transform"
            >
              <div data-controller-float="black" className="will-change-transform">
                <Image
                  src={controllerblack}
                  alt="Mando inalámbrico negro"
                  width={340}
                  height={340}
                  sizes="(max-width: 640px) 195px, (max-width: 1024px) 250px, 310px"
                  className="w-full h-auto object-contain drop-shadow-[0_24px_28px_rgba(0,0,0,0.65)]"
                />
              </div>
            </div>

            <div
              data-controller-parallax="white"
              className="relative z-20 w-[205px] sm:w-[260px] lg:w-[330px] -mt-16 sm:-mt-24 lg:-mt-32 will-change-transform"
            >
              <div data-controller-float="white" className="will-change-transform">
                <Image
                  src={controllerwhite}
                  alt="Mando inalámbrico blanco"
                  width={360}
                  height={360}
                  sizes="(max-width: 640px) 205px, (max-width: 1024px) 260px, 330px"
                  className="w-full h-auto object-contain drop-shadow-[0_28px_32px_rgba(0,0,0,0.68)]"
                />
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 py-4 lg:py-12 space-y-5 text-center lg:text-left">
            <div
              data-beta-item
              className="inline-flex items-center gap-2 text-xs font-mono text-[#A1A1AA]"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#3B82F6]" />
              <span>Programa Beta Games</span>
            </div>

            <h2
              data-beta-item
              className="font-display text-2xl sm:text-3xl lg:text-[34px] font-medium tracking-[-0.02em] text-[#F2F2F4] max-w-xl mx-auto lg:mx-0 leading-[1.15]"
            >
              Prueba títulos antes del lanzamiento y participa en su desarrollo
            </h2>

            <p
              data-beta-item
              className="text-sm sm:text-base text-[#A1A1AA] max-w-lg mx-auto lg:mx-0 leading-relaxed"
            >
              Acceso gratuito a fases cerradas para enviar comentarios directos a los
              estudios de Hades II, Manor Lords y The Finals.
            </p>

            <div
              data-beta-item
              className="pt-1 flex flex-wrap items-center justify-center lg:justify-start gap-4"
            >
              <button
                type="button"
                onClick={() => setShowPopup(true)}
                className="h-11 px-6 rounded-full bg-[#3B82F6] hover:bg-[#2563EB] text-white text-sm font-medium inline-flex items-center gap-2 transition-colors duration-150 active:scale-[0.98]"
              >
                <span>Solicitar acceso gratuito</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
              </button>
              <span className="text-xs font-mono text-[#71717A]">
                3 betas abiertas ahora
              </span>
            </div>
          </div>
        </div>
      </div>

      {showPopup && (
        <div
          className="fixed inset-0 flex items-center justify-center bg-black/75 backdrop-blur-sm z-[1100] p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Registro Programa Beta"
          onClick={(e) => {
            if (e.target === e.currentTarget) handleClose();
          }}
        >
          <div className="max-w-md w-full p-6 bg-[#18181B] border border-white/[0.1] rounded-2xl shadow-2xl relative max-h-[90vh] overflow-y-auto space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Image src={gojogameslogo} alt="GojoGames" width={28} height={28} />
                <h3 className="font-display text-base font-medium text-[#F2F2F4]">
                  Programa Beta Games
                </h3>
              </div>
              <button
                type="button"
                className="text-[#71717A] hover:text-[#F2F2F4] p-1 transition-colors"
                onClick={handleClose}
                aria-label="Cerrar ventana"
              >
                <X className="w-4 h-4" strokeWidth={1.75} />
              </button>
            </div>

            <div className="space-y-2">
              <p className="text-xs text-[#A1A1AA]">Selecciona un título disponible</p>
              <div className="space-y-2">
                {AVAILABLE_BETAS.map((beta) => {
                  const selected = betaCode === beta.name;
                  return (
                    <button
                      type="button"
                      key={beta.name}
                      onClick={() => setBetaCode(beta.name)}
                      className={`w-full text-left px-3.5 py-2.5 rounded-xl border transition-colors ${
                        selected
                          ? "bg-[#3B82F6]/15 border-[#3B82F6] text-[#F2F2F4]"
                          : "bg-[#222226] border-white/[0.08] text-[#D4D4D8] hover:border-white/[0.16]"
                      }`}
                    >
                      <p className="text-sm font-medium">{beta.name}</p>
                      <p className="text-xs text-[#71717A] mt-0.5">
                        {beta.developer} · {beta.publisher}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {showLoader ? (
              <div className="flex flex-col items-center py-8 gap-3">
                <Loader2 className="w-6 h-6 text-[#3B82F6] animate-spin" />
                <p className="text-sm text-[#A1A1AA]">Enviando solicitud...</p>
              </div>
            ) : submitted ? (
              <div className="flex flex-col items-center py-6 gap-2 text-center">
                <CheckCircle2 className="w-9 h-9 text-[#4CC38A]" strokeWidth={1.5} />
                <p className="text-sm font-medium text-[#F2F2F4]">
                  Solicitud confirmada
                </p>
                <p className="text-xs text-[#A1A1AA]">
                  Recibirás tu clave por correo cuando se abra la siguiente oleada.
                </p>
              </div>
            ) : (
              <form className="space-y-3.5" onSubmit={handleSubmit}>
                <div>
                  <label
                    htmlFor="betaCode"
                    className="block text-xs text-[#A1A1AA] mb-1.5"
                  >
                    Juego beta
                  </label>
                  <select
                    id="betaCode"
                    value={betaCode}
                    onChange={(e) => setBetaCode(e.target.value)}
                    required
                    className="w-full h-10 px-3 rounded-lg bg-[#222226] border border-white/[0.09] text-sm text-[#F2F2F4] focus:outline-none focus:border-[#3B82F6]"
                  >
                    <option value="">Selecciona un título</option>
                    {AVAILABLE_BETAS.map((beta) => (
                      <option key={beta.name} value={beta.name}>
                        {beta.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="userId"
                    className="block text-xs text-[#A1A1AA] mb-1.5"
                  >
                    Usuario
                  </label>
                  <input
                    type="text"
                    id="userId"
                    value={userId}
                    onChange={(e) => setUserId(e.target.value)}
                    required
                    placeholder="Tu nombre de jugador"
                    className="w-full h-10 px-3 rounded-lg bg-[#222226] border border-white/[0.09] text-sm text-[#F2F2F4] placeholder-[#71717A] focus:outline-none focus:border-[#3B82F6]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="email"
                    className="block text-xs text-[#A1A1AA] mb-1.5"
                  >
                    Correo electrónico
                  </label>
                  <input
                    type="email"
                    id="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    placeholder="correo@ejemplo.com"
                    className="w-full h-10 px-3 rounded-lg bg-[#222226] border border-white/[0.09] text-sm text-[#F2F2F4] placeholder-[#71717A] focus:outline-none focus:border-[#3B82F6]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full h-10 rounded-full bg-[#F2F2F4] hover:bg-white text-[#111113] text-sm font-medium transition-colors active:scale-[0.98]"
                >
                  Enviar solicitud
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
