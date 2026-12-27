"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { UserButton } from "@clerk/nextjs";
import {
  Search,
  X,
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  CreditCard,
  ClipboardList,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import { getJuegosBuscar } from "@/lib/actions/juegos.actions";
import { createOrders } from "@/lib/actions/orders.actions";
import { useStore } from "@/context/StoreContext";
import { Juego } from "@/types";
import gojogameslogo from "../../public/assets/img/gojogameslogo.svg";

const NAV_LINKS = [
  { href: "/#tendencias", label: "Tendencias" },
  { href: "/#ofertas", label: "Ofertas" },
  { href: "/#proximos", label: "Próximos" },
  { href: "/#beta", label: "Beta" },
  { href: "/#categorias", label: "Categorías" },
];

export default function Navbar() {
  const {
    userId,
    isSignedIn,
    isDemoMode,
    clerkEnabled,
    cartItems,
    cartCount,
    cartTotal,
    removeFromCart,
    increaseQuantity,
    decreaseQuantity,
    clearCart,
    addDemoOrder,
    notify,
  } = useStore();

  const [isScrolled, setIsScrolled] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [juegosEncontrados, setJuegosEncontrados] = useState<Juego[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isLoadingPayment, setIsLoadingPayment] = useState(false);
  const [isPaymentSuccess, setIsPaymentSuccess] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const cartRef = useRef<HTMLDivElement>(null);
  const searchRequestId = useRef(0);
  const paymentTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 12);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (cartRef.current && !cartRef.current.contains(target)) {
        setIsCartOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(target)) {
        setSearchValue("");
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsCartOpen(false);
        setSearchValue("");
        searchInputRef.current?.blur();
      } else if (
        event.key === "/" &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA" &&
        document.activeElement?.tagName !== "SELECT"
      ) {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (paymentTimerRef.current) clearTimeout(paymentTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const trimmed = searchValue.trim();
    if (!trimmed) {
      setJuegosEncontrados([]);
      setIsSearching(false);
      return;
    }

    const requestId = ++searchRequestId.current;
    setIsSearching(true);

    const debounceTimer = setTimeout(async () => {
      try {
        const juegos = await getJuegosBuscar(trimmed);
        if (requestId === searchRequestId.current) {
          setJuegosEncontrados(Array.isArray(juegos) ? juegos : []);
        }
      } catch (error) {
        console.error(error);
      } finally {
        if (requestId === searchRequestId.current) {
          setIsSearching(false);
        }
      }
    }, 200);

    return () => clearTimeout(debounceTimer);
  }, [searchValue]);

  const handleCartIconClick = useCallback(() => {
    if (!isSignedIn) {
      notify("Inicia sesión para abrir tu carrito", "error");
      return;
    }
    setIsCartOpen((prev) => !prev);
  }, [isSignedIn, notify]);

  const handlePayment = async () => {
    if (!userId || cartItems.length === 0) return;

    const compra_juego = cartItems.map((item) => ({
      titulo: item.titulo,
      precio: item.precio,
      foto: item.foto,
      cantidad: item.cantidad,
    }));

    setIsLoadingPayment(true);
    try {
      const result = await createOrders(
        userId,
        compra_juego,
        Number(cartTotal.toFixed(2))
      );

      if (!result.persistedInDb) {
        addDemoOrder(result.order);
      }

      setIsLoadingPayment(false);
      setIsPaymentSuccess(true);
      clearCart();
      notify("Pedido completado correctamente", "success");

      paymentTimerRef.current = setTimeout(() => {
        setIsPaymentSuccess(false);
      }, 2200);
    } catch (error) {
      console.error(error);
      notify("No se pudo procesar el pago. Inténtalo de nuevo", "error");
      setIsLoadingPayment(false);
    }
  };

  return (
    <header
      className={`fixed top-0 left-0 w-full z-50 h-16 transition-[background-color,border-color] duration-200 ease-smooth ${
        isScrolled
          ? "bg-[#111113]/90 backdrop-blur-md border-b border-white/[0.08]"
          : "bg-gradient-to-b from-[#111113]/85 to-transparent border-b border-transparent"
      }`}
    >
      <div className="max-w-[1440px] mx-auto h-full px-4 sm:px-6 lg:px-10 flex items-center justify-between gap-4">
        <div className="flex items-center gap-7 shrink-0">
          <Link
            href="/"
            className="flex items-center gap-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] rounded-lg"
            aria-label="GojoGames inicio"
          >
            <Image
              src={gojogameslogo}
              alt="GojoGames"
              width={36}
              height={36}
              priority
              className="w-9 h-9 object-contain"
            />
            <span className="font-display font-semibold text-base tracking-[-0.01em] text-[#F2F2F4] hidden sm:inline">
              GojoGames
            </span>
          </Link>

          <nav className="hidden lg:flex items-center gap-1" aria-label="Navegación principal">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="px-3 py-1.5 text-sm font-normal text-[#A1A1AA] hover:text-[#F2F2F4] rounded-lg hover:bg-white/[0.05] transition-colors duration-150"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <div ref={searchRef} className="flex-1 max-w-md relative">
          <form
            className="relative flex items-center"
            onSubmit={(e) => e.preventDefault()}
            role="search"
          >
            <Search
              className="w-4 h-4 text-[#71717A] absolute left-3 pointer-events-none"
              strokeWidth={1.75}
            />
            <input
              ref={searchInputRef}
              className="w-full h-9 pl-9 pr-14 rounded-lg bg-[#18181B]/95 border border-white/[0.09] text-sm text-[#F2F2F4] placeholder-[#71717A] focus:outline-none focus:border-[#3B82F6] focus:bg-[#1C1C20] transition-colors duration-150"
              placeholder="Buscar juegos"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              type="text"
              aria-label="Buscar videojuegos"
            />
            {searchValue ? (
              <button
                className="absolute right-2.5 text-[#71717A] hover:text-[#F2F2F4] p-0.5 transition-colors"
                type="button"
                onClick={() => setSearchValue("")}
                aria-label="Limpiar búsqueda"
              >
                <X className="w-4 h-4" strokeWidth={1.75} />
              </button>
            ) : (
              <kbd className="hidden sm:inline-flex items-center justify-center absolute right-2.5 h-5 px-1.5 text-[11px] font-mono text-[#71717A] bg-[#222226] border border-white/[0.08] rounded">
                /
              </kbd>
            )}
          </form>

          {searchValue.trim() !== "" && (
            <div className="absolute top-full left-0 right-0 sm:left-1/2 sm:-translate-x-1/2 mt-2 w-full sm:w-[min(92vw,540px)] z-50">
              <div className="bg-[#18181B] border border-white/[0.1] rounded-2xl shadow-2xl overflow-hidden">
                <div className="flex justify-between items-center px-4 py-2.5 border-b border-white/[0.07]">
                  <p className="text-xs font-mono text-[#A1A1AA] tabular-nums">
                    {isSearching
                      ? "Buscando..."
                      : `${juegosEncontrados.length} resultado${juegosEncontrados.length === 1 ? "" : "s"}`}
                  </p>
                  <button
                    className="text-[#71717A] hover:text-[#F2F2F4] p-0.5"
                    type="button"
                    onClick={() => setSearchValue("")}
                    aria-label="Cerrar resultados"
                  >
                    <X className="w-4 h-4" strokeWidth={1.75} />
                  </button>
                </div>

                {!isSearching && juegosEncontrados.length === 0 ? (
                  <p className="text-center text-[#71717A] py-8 text-sm">
                    No hay juegos que coincidan con &ldquo;{searchValue}&rdquo;
                  </p>
                ) : (
                  <div className="max-h-[60vh] overflow-y-auto divide-y divide-white/[0.05]">
                    {juegosEncontrados.map((juego) => (
                      <Link
                        href={`/games/${juego._id}`}
                        key={juego._id}
                        onClick={() => setSearchValue("")}
                        className="flex items-center gap-3 px-4 py-2.5 hover:bg-[#222226] transition-colors duration-150"
                      >
                        <div className="w-20 aspect-video relative shrink-0 rounded-md overflow-hidden bg-[#222226]">
                          <Image
                            src={juego.foto}
                            alt={juego.titulo}
                            fill
                            sizes="80px"
                            className="object-cover"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-[#F2F2F4] truncate">
                            {juego.titulo}
                          </p>
                          <p className="text-xs text-[#71717A] truncate">
                            {juego.genero}
                          </p>
                        </div>
                        <div className="text-right shrink-0 font-mono tabular-nums">
                          {juego.fecha ? (
                            <span className="text-xs text-[#EAB308]">
                              {juego.fecha}
                            </span>
                          ) : juego.oferta ? (
                            <div className="flex flex-col items-end">
                              <span className="text-sm font-medium text-[#4CC38A]">
                                {juego.precio.toFixed(2)}€
                              </span>
                              {juego.precio_original > 0 && (
                                <span className="text-[11px] text-[#71717A] line-through">
                                  {juego.precio_original.toFixed(2)}€
                                </span>
                              )}
                            </div>
                          ) : (
                            <span className="text-sm font-medium text-[#F2F2F4]">
                              {juego.precio.toFixed(2)}€
                            </span>
                          )}
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {isSignedIn && (
            <div className="relative" ref={cartRef}>
              <button
                type="button"
                onClick={handleCartIconClick}
                aria-label="Abrir carrito"
                aria-expanded={isCartOpen}
                className="relative h-9 px-3 rounded-lg bg-[#18181B] hover:bg-[#222226] border border-white/[0.08] text-[#F2F2F4] flex items-center gap-2 transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
              >
                <ShoppingBag className="w-4 h-4 text-[#A1A1AA]" strokeWidth={1.75} />
                <span className="font-mono text-xs tabular-nums font-medium">
                  {cartCount}
                </span>
              </button>

              {isCartOpen && (
                <div className="absolute top-full right-0 mt-2 z-50 w-[min(92vw,380px)]">
                  <div className="bg-[#18181B] border border-white/[0.1] rounded-2xl shadow-2xl overflow-hidden flex flex-col">
                    <div className="flex justify-between items-center px-4 py-3 border-b border-white/[0.07]">
                      <div className="flex items-center gap-2">
                        <h2 className="text-sm font-medium text-[#F2F2F4]">Carrito</h2>
                        <span className="text-xs font-mono text-[#71717A] tabular-nums">
                          ({cartCount})
                        </span>
                      </div>
                      <button
                        type="button"
                        className="text-[#71717A] hover:text-[#F2F2F4] p-0.5 transition-colors"
                        onClick={() => setIsCartOpen(false)}
                        aria-label="Cerrar carrito"
                      >
                        <X className="w-4 h-4" strokeWidth={1.75} />
                      </button>
                    </div>

                    {isLoadingPayment ? (
                      <div className="flex flex-col items-center justify-center py-10 gap-3">
                        <Loader2 className="w-6 h-6 text-[#3B82F6] animate-spin" />
                        <p className="text-sm text-[#A1A1AA]">Procesando pedido...</p>
                      </div>
                    ) : isPaymentSuccess ? (
                      <div className="flex flex-col items-center py-8 px-4 gap-3 text-center">
                        <CheckCircle2
                          className="w-9 h-9 text-[#4CC38A]"
                          strokeWidth={1.5}
                        />
                        <p className="text-sm font-medium text-[#F2F2F4]">
                          Pedido registrado con éxito
                        </p>
                        <Link
                          href="/myorders"
                          onClick={() => setIsCartOpen(false)}
                          className="text-xs text-[#3B82F6] hover:underline"
                        >
                          Ver en Mis pedidos
                        </Link>
                      </div>
                    ) : cartItems.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-8 px-4 text-center">
                        <ShoppingBag
                          className="w-8 h-8 text-[#71717A] mb-2"
                          strokeWidth={1.5}
                        />
                        <p className="text-sm text-[#A1A1AA]">Tu carrito está vacío</p>
                        <Link
                          href="/myorders"
                          onClick={() => setIsCartOpen(false)}
                          className="mt-4 w-full h-9 rounded-lg bg-[#222226] hover:bg-[#2A2A30] border border-white/[0.08] text-sm text-[#F2F2F4] flex items-center justify-center gap-2 transition-colors"
                        >
                          <ClipboardList className="w-4 h-4 text-[#A1A1AA]" strokeWidth={1.75} />
                          <span>Mis pedidos</span>
                        </Link>
                      </div>
                    ) : (
                      <>
                        <div className="overflow-y-auto max-h-[300px] divide-y divide-white/[0.06]">
                          {cartItems.map((item) => (
                            <div
                              key={item._id}
                              className="flex items-center gap-3 px-4 py-3"
                            >
                              <div className="w-16 aspect-video relative shrink-0 rounded-md overflow-hidden bg-[#222226]">
                                <Image
                                  src={item.foto}
                                  alt={item.titulo}
                                  fill
                                  sizes="64px"
                                  className="object-cover"
                                />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-[#F2F2F4] truncate">
                                  {item.titulo}
                                </p>
                                <p className="text-xs font-mono tabular-nums text-[#A1A1AA] mt-0.5">
                                  {(item.precio * item.cantidad).toFixed(2)}€
                                </p>
                              </div>
                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  type="button"
                                  className="w-6 h-6 rounded-md bg-[#222226] hover:bg-[#2C2C32] flex items-center justify-center text-[#A1A1AA] hover:text-[#F2F2F4] transition-colors"
                                  onClick={() => decreaseQuantity(item._id)}
                                  aria-label={`Reducir cantidad de ${item.titulo}`}
                                >
                                  <Minus className="w-3 h-3" strokeWidth={1.75} />
                                </button>
                                <span className="font-mono text-xs tabular-nums w-5 text-center text-[#F2F2F4]">
                                  {item.cantidad}
                                </span>
                                <button
                                  type="button"
                                  className="w-6 h-6 rounded-md bg-[#222226] hover:bg-[#2C2C32] flex items-center justify-center text-[#A1A1AA] hover:text-[#F2F2F4] transition-colors"
                                  onClick={() => increaseQuantity(item._id)}
                                  aria-label={`Aumentar cantidad de ${item.titulo}`}
                                >
                                  <Plus className="w-3 h-3" strokeWidth={1.75} />
                                </button>
                                <button
                                  type="button"
                                  className="w-6 h-6 rounded-md hover:bg-[#E5484D]/15 flex items-center justify-center text-[#71717A] hover:text-[#E5484D] ml-0.5 transition-colors"
                                  onClick={() => removeFromCart(item._id)}
                                  aria-label={`Eliminar ${item.titulo}`}
                                >
                                  <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>

                        <div className="p-4 border-t border-white/[0.07] bg-[#151518] space-y-2.5">
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-[#A1A1AA]">Total</span>
                            <span className="font-mono font-medium text-base tabular-nums text-[#F2F2F4]">
                              {cartTotal.toFixed(2)}€
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={handlePayment}
                            disabled={isLoadingPayment}
                            className="w-full h-10 rounded-lg bg-[#F2F2F4] hover:bg-white text-[#111113] font-medium text-sm flex items-center justify-center gap-2 transition-colors active:scale-[0.98]"
                          >
                            <CreditCard className="w-4 h-4" strokeWidth={1.75} />
                            <span>Finalizar pedido</span>
                          </button>
                          <Link
                            href="/myorders"
                            onClick={() => setIsCartOpen(false)}
                            className="w-full h-9 rounded-lg bg-[#222226] hover:bg-[#2A2A30] border border-white/[0.08] text-sm text-[#F2F2F4] flex items-center justify-center gap-2 transition-colors"
                          >
                            <ClipboardList className="w-4 h-4 text-[#A1A1AA]" strokeWidth={1.75} />
                            <span>Mis pedidos</span>
                          </Link>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {clerkEnabled ? (
            isSignedIn ? (
              <UserButton afterSignOutUrl="/" />
            ) : (
              <Link
                href="/sign-in"
                className="h-9 px-4 rounded-lg bg-[#3B82F6] hover:bg-[#2563EB] text-white text-sm font-medium flex items-center transition-colors duration-150"
              >
                Iniciar sesión
              </Link>
            )
          ) : (
            isDemoMode && (
              <Link
                href="/myorders"
                className="h-9 px-3 rounded-lg bg-[#18181B] hover:bg-[#222226] border border-white/[0.08] text-xs font-mono text-[#A1A1AA] hover:text-[#F2F2F4] flex items-center gap-1.5 transition-colors"
                title="Catálogo local sin claves Clerk/MongoDB"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[#4CC38A]" />
                <span>Demo</span>
              </Link>
            )
          )}
        </div>
      </div>
    </header>
  );
}
