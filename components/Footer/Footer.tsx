"use client";

import React, { useState, useEffect, useRef } from "react";
import Image, { StaticImageData } from "next/image";
import Link from "next/link";
import { Globe, Coins, MapPin, ChevronDown } from "lucide-react";
import mastercard from "../../public/assets/icons/mastercard.svg";
import paypal from "../../public/assets/icons/paypal.svg";
import visa from "../../public/assets/icons/visa.svg";
import instagram from "../../public/assets/icons/instagram.svg";
import x from "../../public/assets/icons/x.svg";
import discord from "../../public/assets/icons/discord.svg";
import twitch from "../../public/assets/icons/twitch.svg";
import youtube from "../../public/assets/icons/youtube.svg";
import securepay from "../../public/assets/icons/securepay.svg";

import Espana from "../../public/assets/img/espana.png";
import Japon from "../../public/assets/img/Japon.png";
import Reinounido from "../../public/assets/img/reino-unido.png";
import USA from "../../public/assets/img/estados-unidos.png";

interface CountryOption {
  country: string;
  language: string;
  currency: string;
  flag: StaticImageData;
}

const COUNTRIES: CountryOption[] = [
  { country: "España", language: "Español", currency: "EUR", flag: Espana },
  { country: "Estados Unidos", language: "Inglés", currency: "USD", flag: USA },
  { country: "Reino Unido", language: "Inglés", currency: "GBP", flag: Reinounido },
  { country: "Japón", language: "Japonés", currency: "JPY", flag: Japon },
];

export const Footer = () => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [selected, setSelected] = useState<CountryOption>(COUNTRIES[0]);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <footer className="cv-auto border-t border-white/[0.07] bg-[#141417] mt-16">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8">
          <div className="space-y-3">
            <h2 className="text-sm font-medium text-[#F2F2F4]">GojoGames</h2>
            <ul className="space-y-2 text-sm text-[#71717A]">
              <li>Sobre nosotros</li>
              <li>Términos y condiciones</li>
              <li>Privacidad y cookies</li>
            </ul>
          </div>

          <div className="space-y-3">
            <h2 className="text-sm font-medium text-[#F2F2F4]">Catálogo</h2>
            <ul className="space-y-2 text-sm text-[#71717A]">
              <li>
                <Link href="/#tendencias" className="hover:text-[#F2F2F4] transition-colors">
                  Nuevo y tendencias
                </Link>
              </li>
              <li>
                <Link href="/#ofertas" className="hover:text-[#F2F2F4] transition-colors">
                  Ofertas activas
                </Link>
              </li>
              <li>
                <Link href="/#proximos" className="hover:text-[#F2F2F4] transition-colors">
                  Próximos lanzamientos
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h2 className="text-sm font-medium text-[#F2F2F4]">Comunidad</h2>
            <ul className="space-y-2 text-sm text-[#71717A]">
              <li>Preguntas frecuentes</li>
              <li>Soporte</li>
              <li>
                <Link href="/#beta" className="hover:text-[#F2F2F4] transition-colors">
                  Programa Beta Games
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h2 className="text-sm font-medium text-[#F2F2F4]">Métodos de pago</h2>
            <div className="flex items-center gap-2">
              <Image src={visa} alt="Visa" width={40} height={26} />
              <Image src={mastercard} alt="Mastercard" width={40} height={26} />
              <Image src={paypal} alt="PayPal" width={40} height={26} />
            </div>
            <div className="pt-1">
              <Image src={securepay} alt="Pago seguro" width={150} height={42} />
            </div>
          </div>

          <div className="space-y-3 col-span-2 md:col-span-4 lg:col-span-1">
            <h2 className="text-sm font-medium text-[#F2F2F4]">Redes</h2>
            <div className="flex items-center gap-3">
              {[
                { src: instagram, alt: "Instagram" },
                { src: x, alt: "X" },
                { src: discord, alt: "Discord" },
                { src: twitch, alt: "Twitch" },
                { src: youtube, alt: "YouTube" },
              ].map((social) => (
                <div
                  key={social.alt}
                  className="w-8 h-8 rounded-lg bg-[#1C1C20] border border-white/[0.08] flex items-center justify-center opacity-80 hover:opacity-100 hover:border-white/[0.18] transition-[opacity,border-color] duration-150 cursor-pointer"
                >
                  <Image src={social.src} alt={social.alt} width={16} height={16} />
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/[0.06] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#71717A]">
          <p>© {new Date().getFullYear()} GojoGames. Todos los derechos reservados.</p>

          <div className="flex flex-wrap items-center gap-3 text-[#A1A1AA]">
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setDropdownOpen((prev) => !prev)}
                className="h-8 px-2.5 rounded-lg bg-[#18181B] border border-white/[0.08] hover:border-white/[0.16] inline-flex items-center gap-1.5 text-xs text-[#F2F2F4] transition-colors"
                aria-expanded={dropdownOpen}
              >
                <MapPin className="w-3.5 h-3.5 text-[#71717A]" strokeWidth={1.75} />
                <span>{selected.country}</span>
                <ChevronDown className="w-3.5 h-3.5 text-[#71717A]" strokeWidth={1.75} />
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 bottom-10 w-52 p-1.5 rounded-xl bg-[#18181B] border border-white/[0.1] shadow-xl z-20 space-y-0.5">
                  {COUNTRIES.map((option) => (
                    <button
                      type="button"
                      key={option.country}
                      onClick={() => {
                        setSelected(option);
                        setDropdownOpen(false);
                      }}
                      className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-left text-xs transition-colors ${
                        selected.country === option.country
                          ? "bg-[#222226] text-[#F2F2F4] font-medium"
                          : "text-[#A1A1AA] hover:bg-[#222226] hover:text-[#F2F2F4]"
                      }`}
                    >
                      <Image src={option.flag} alt={option.country} width={18} height={13} />
                      <span>
                        {option.country} ({option.currency})
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <span className="inline-flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-[#71717A]" strokeWidth={1.75} />
              {selected.language}
            </span>

            <span className="inline-flex items-center gap-1.5 font-mono">
              <Coins className="w-3.5 h-3.5 text-[#71717A]" strokeWidth={1.75} />
              {selected.currency}
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};
