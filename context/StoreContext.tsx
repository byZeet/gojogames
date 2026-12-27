"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useUser } from "@clerk/nextjs";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";
import { CartItem, Juego, Order } from "@/types";

const CART_STORAGE_KEY = "gojogames_cart";
const FAVORITES_STORAGE_KEY = "gojogames_favorites";
const DEMO_ORDERS_STORAGE_KEY = "gojogames_demo_orders";
const MAX_CART_ITEMS = 10;

type ToastVariant = "success" | "error" | "info";

interface ToastMessage {
  id: number;
  message: string;
  variant: ToastVariant;
}

interface StoreContextValue {
  userId: string;
  isSignedIn: boolean;
  isLoaded: boolean;
  isDemoMode: boolean;
  clerkEnabled: boolean;
  cartItems: CartItem[];
  cartCount: number;
  cartTotal: number;
  addToCart: (juego: Juego) => void;
  removeFromCart: (id: string) => void;
  increaseQuantity: (id: string) => void;
  decreaseQuantity: (id: string) => void;
  clearCart: () => void;
  isInCart: (id: string) => boolean;
  favorites: string[];
  toggleFavorite: (juego: Juego) => void;
  isFavorite: (id: string) => boolean;
  demoOrders: Order[];
  addDemoOrder: (order: Order) => void;
  notify: (message: string, variant?: ToastVariant) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function safeReadStorage<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteStorage<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private mode errors
  }
}

interface InnerProps {
  children: React.ReactNode;
  userId: string;
  isSignedIn: boolean;
  isLoaded: boolean;
  isDemoMode: boolean;
  clerkEnabled: boolean;
}

function StoreProviderInner({
  children,
  userId,
  isSignedIn,
  isLoaded,
  isDemoMode,
  clerkEnabled,
}: InnerProps) {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [demoOrders, setDemoOrders] = useState<Order[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const toastIdRef = useRef(0);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback(
    (message: string, variant: ToastVariant = "info") => {
      const id = ++toastIdRef.current;
      setToasts((prev) => [...prev.slice(-2), { id, message, variant }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 2400);
    },
    []
  );

  useEffect(() => {
    setCartItems(safeReadStorage<CartItem[]>(CART_STORAGE_KEY, []));
    setFavorites(safeReadStorage<string[]>(FAVORITES_STORAGE_KEY, []));
    setDemoOrders(safeReadStorage<Order[]>(DEMO_ORDERS_STORAGE_KEY, []));
    setHydrated(true);

    const handleStorage = (event: StorageEvent) => {
      if (event.key === CART_STORAGE_KEY) {
        setCartItems(safeReadStorage<CartItem[]>(CART_STORAGE_KEY, []));
      } else if (event.key === FAVORITES_STORAGE_KEY) {
        setFavorites(safeReadStorage<string[]>(FAVORITES_STORAGE_KEY, []));
      } else if (event.key === DEMO_ORDERS_STORAGE_KEY) {
        setDemoOrders(safeReadStorage<Order[]>(DEMO_ORDERS_STORAGE_KEY, []));
      }
    };

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  useEffect(() => {
    if (hydrated && clerkEnabled && isLoaded && !isSignedIn) {
      setCartItems([]);
      safeWriteStorage(CART_STORAGE_KEY, []);
    }
  }, [hydrated, clerkEnabled, isLoaded, isSignedIn]);

  const updateCart = useCallback((updater: (prev: CartItem[]) => CartItem[]) => {
    setCartItems((prev) => {
      const next = updater(prev);
      safeWriteStorage(CART_STORAGE_KEY, next);
      return next;
    });
  }, []);

  const addToCart = useCallback(
    (juego: Juego) => {
      if (!isSignedIn) {
        notify("Inicia sesión para añadir juegos al carrito", "error");
        return;
      }

      if (!juego.stock) {
        notify("Este título no tiene stock disponible", "error");
        return;
      }

      const currentCount = cartItems.reduce((acc, item) => acc + item.cantidad, 0);
      if (currentCount >= MAX_CART_ITEMS) {
        notify(`Máximo ${MAX_CART_ITEMS} artículos en el carrito`, "error");
        return;
      }

      updateCart((prev) => {
        const existingIndex = prev.findIndex((item) => item._id === juego._id);
        if (existingIndex !== -1) {
          return prev.map((item, idx) =>
            idx === existingIndex ? { ...item, cantidad: item.cantidad + 1 } : item
          );
        }
        return [...prev, { ...juego, cantidad: 1 }];
      });

      notify(`${juego.titulo} añadido al carrito`, "success");
    },
    [isSignedIn, cartItems, updateCart, notify]
  );

  const removeFromCart = useCallback(
    (id: string) => {
      updateCart((prev) => prev.filter((item) => item._id !== id));
    },
    [updateCart]
  );

  const increaseQuantity = useCallback(
    (id: string) => {
      const currentCount = cartItems.reduce((acc, item) => acc + item.cantidad, 0);
      if (currentCount >= MAX_CART_ITEMS) {
        notify(`Máximo ${MAX_CART_ITEMS} artículos en el carrito`, "error");
        return;
      }
      updateCart((prev) =>
        prev.map((item) =>
          item._id === id ? { ...item, cantidad: item.cantidad + 1 } : item
        )
      );
    },
    [cartItems, updateCart, notify]
  );

  const decreaseQuantity = useCallback(
    (id: string) => {
      updateCart((prev) =>
        prev
          .map((item) =>
            item._id === id ? { ...item, cantidad: item.cantidad - 1 } : item
          )
          .filter((item) => item.cantidad > 0)
      );
    },
    [updateCart]
  );

  const clearCart = useCallback(() => {
    updateCart(() => []);
  }, [updateCart]);

  const isInCart = useCallback(
    (id: string) => cartItems.some((item) => item._id === id),
    [cartItems]
  );

  const toggleFavorite = useCallback(
    (juego: Juego) => {
      setFavorites((prev) => {
        const exists = prev.includes(juego._id);
        const next = exists
          ? prev.filter((fid) => fid !== juego._id)
          : [...prev, juego._id];
        safeWriteStorage(FAVORITES_STORAGE_KEY, next);
        notify(
          exists
            ? `${juego.titulo} quitado de favoritos`
            : `${juego.titulo} guardado en favoritos`,
          exists ? "info" : "success"
        );
        return next;
      });
    },
    [notify]
  );

  const isFavorite = useCallback(
    (id: string) => favorites.includes(id),
    [favorites]
  );

  const addDemoOrder = useCallback((order: Order) => {
    setDemoOrders((prev) => {
      const next = [order, ...prev];
      safeWriteStorage(DEMO_ORDERS_STORAGE_KEY, next);
      return next;
    });
  }, []);

  const cartCount = useMemo(
    () => cartItems.reduce((acc, item) => acc + item.cantidad, 0),
    [cartItems]
  );

  const cartTotal = useMemo(
    () => cartItems.reduce((acc, item) => acc + item.precio * item.cantidad, 0),
    [cartItems]
  );

  const value = useMemo<StoreContextValue>(
    () => ({
      userId,
      isSignedIn,
      isLoaded,
      isDemoMode,
      clerkEnabled,
      cartItems,
      cartCount,
      cartTotal,
      addToCart,
      removeFromCart,
      increaseQuantity,
      decreaseQuantity,
      clearCart,
      isInCart,
      favorites,
      toggleFavorite,
      isFavorite,
      demoOrders,
      addDemoOrder,
      notify,
    }),
    [
      userId,
      isSignedIn,
      isLoaded,
      isDemoMode,
      clerkEnabled,
      cartItems,
      cartCount,
      cartTotal,
      addToCart,
      removeFromCart,
      increaseQuantity,
      decreaseQuantity,
      clearCart,
      isInCart,
      favorites,
      toggleFavorite,
      isFavorite,
      demoOrders,
      addDemoOrder,
      notify,
    ]
  );

  return (
    <StoreContext.Provider value={value}>
      {children}
      {toasts.length > 0 && (
        <div
          className="fixed bottom-5 right-5 z-[1200] flex flex-col gap-2 max-w-[340px] w-[calc(100vw-2.5rem)] pointer-events-none"
          aria-live="polite"
        >
          {toasts.map((t) => (
            <div
              key={t.id}
              className="pointer-events-auto animate-toast-in flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-[#1C1C20] border border-white/[0.1] text-[#F2F2F4] text-sm shadow-lg"
            >
              {t.variant === "success" && (
                <CheckCircle2 className="w-4 h-4 text-[#4CC38A] shrink-0" strokeWidth={1.75} />
              )}
              {t.variant === "error" && (
                <AlertCircle className="w-4 h-4 text-[#E5484D] shrink-0" strokeWidth={1.75} />
              )}
              {t.variant === "info" && (
                <Info className="w-4 h-4 text-[#3B82F6] shrink-0" strokeWidth={1.75} />
              )}
              <span className="flex-1 leading-snug">{t.message}</span>
              <button
                type="button"
                onClick={() => dismissToast(t.id)}
                className="text-[#71717A] hover:text-[#F2F2F4] transition-colors p-0.5"
                aria-label="Cerrar aviso"
              >
                <X className="w-3.5 h-3.5" strokeWidth={1.75} />
              </button>
            </div>
          ))}
        </div>
      )}
    </StoreContext.Provider>
  );
}

function ClerkStoreBridge({ children }: { children: React.ReactNode }) {
  const { user, isLoaded, isSignedIn } = useUser();

  return (
    <StoreProviderInner
      userId={user?.id ?? ""}
      isSignedIn={Boolean(isSignedIn)}
      isLoaded={isLoaded}
      isDemoMode={false}
      clerkEnabled={true}
    >
      {children}
    </StoreProviderInner>
  );
}

export function AppProviders({
  children,
  clerkEnabled,
}: {
  children: React.ReactNode;
  clerkEnabled: boolean;
}) {
  if (clerkEnabled) {
    return <ClerkStoreBridge>{children}</ClerkStoreBridge>;
  }

  return (
    <StoreProviderInner
      userId="demo-user"
      isSignedIn={true}
      isLoaded={true}
      isDemoMode={true}
      clerkEnabled={false}
    >
      {children}
    </StoreProviderInner>
  );
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore debe utilizarse dentro de AppProviders");
  }
  return ctx;
}
