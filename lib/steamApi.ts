import { Juego } from "@/types";

const STEAM_HEADERS = {
  "User-Agent": "GojoGames/1.0 (+https://gojogames.vercel.app)",
  Accept: "application/json",
};

const HARDWARE_KEYWORDS = [
  "steam controller",
  "steam machine",
  "steam deck",
  "valve index",
  "vr headset",
];

const UPCOMING_APP_IDS = [2769570, 1340720, 388860, 2439280];

interface SteamFeaturedItem {
  id: number;
  type: number;
  name: string;
  discounted?: boolean;
  discount_percent?: number;
  original_price?: number | null;
  final_price?: number;
  discount_expiration?: number;
  large_capsule_image?: string;
  header_image?: string;
}

interface SteamFeaturedResponse {
  specials?: { items?: SteamFeaturedItem[] };
  top_sellers?: { items?: SteamFeaturedItem[] };
  new_releases?: { items?: SteamFeaturedItem[] };
}

interface SteamAppDetailsData {
  steam_appid: number;
  name: string;
  short_description?: string;
  header_image?: string;
  genres?: { id: string; description: string }[];
  price_overview?: {
    initial: number;
    final: number;
    discount_percent: number;
  };
  is_free?: boolean;
  demos?: { appid: number }[];
  dlc?: number[];
  release_date?: {
    coming_soon?: boolean;
    date?: string;
  };
  screenshots?: { path_thumbnail: string; path_full: string }[];
}

interface SteamSearchItem {
  id: number;
  name: string;
  tiny_image?: string;
  price?: {
    initial: number;
    final: number;
  };
}

function isRealGame(item: { name?: string; final_price?: number; type?: number }): boolean {
  if (!item.name) return false;
  if (item.type !== undefined && item.type !== 0) return false;
  const lower = item.name.toLowerCase();
  if (HARDWARE_KEYWORDS.some((kw) => lower.includes(kw))) return false;
  if (item.final_price && item.final_price > 12000) return false;
  return true;
}

function formatExpiration(unixSeconds?: number): string | undefined {
  if (!unixSeconds) return undefined;
  const diffMs = unixSeconds * 1000 - Date.now();
  if (diffMs <= 0) return undefined;
  const totalHours = Math.floor(diffMs / (1000 * 60 * 60));
  const days = Math.floor(totalHours / 24);
  const hours = totalHours % 24;
  if (days > 0) return `${days}d ${hours}h`;
  const mins = Math.max(1, Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60)));
  return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
}

function steamHeaderUrl(appId: number, fallbackUrl?: string): string {
  return (
    fallbackUrl ||
    `https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/${appId}/header.jpg`
  );
}

async function fetchWithTimeout(url: string, revalidateSeconds: number, timeoutMs = 4500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      headers: STEAM_HEADERS,
      signal: controller.signal,
      next: { revalidate: revalidateSeconds },
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchSteamAppDetails(appId: number): Promise<SteamAppDetailsData | null> {
  const data = (await fetchWithTimeout(
    `https://store.steampowered.com/api/appdetails?appids=${appId}&cc=es&l=spanish`,
    21600
  )) as Record<string, { success: boolean; data?: SteamAppDetailsData }> | null;

  const entry = data?.[String(appId)];
  if (!entry?.success || !entry.data) return null;
  return entry.data;
}

function mapDetailsToJuego(
  details: SteamAppDetailsData,
  overrides?: Partial<Juego>
): Juego {
  const priceOverview = details.price_overview;
  const precio = priceOverview ? priceOverview.final / 100 : details.is_free ? 0 : 0;
  const precioOriginal = priceOverview ? priceOverview.initial / 100 : precio;
  const discount = priceOverview?.discount_percent ?? 0;
  const genres =
    details.genres && details.genres.length > 0
      ? details.genres
          .slice(0, 2)
          .map((g) => g.description)
          .join(" · ")
      : "Acción · Aventura";

  const screenshots = (details.screenshots ?? [])
    .slice(0, 4)
    .map((s) => s.path_full || s.path_thumbnail)
    .filter(Boolean);

  return {
    _id: `steam-${details.steam_appid}`,
    titulo: details.name,
    genero: genres,
    precio: overrides?.precio ?? precio,
    precio_original: overrides?.precio_original ?? precioOriginal,
    oferta: (overrides?.oferta_aplicada ?? discount) > 0 ? 1 : 0,
    oferta_aplicada: overrides?.oferta_aplicada ?? discount,
    foto: steamHeaderUrl(details.steam_appid, details.header_image),
    demo_disponible: Boolean(details.demos && details.demos.length > 0),
    dlc: Boolean(details.dlc && details.dlc.length > 0),
    stock: true,
    tiempo_restante: overrides?.tiempo_restante,
    fecha: details.release_date?.coming_soon
      ? details.release_date.date || "Próximamente"
      : undefined,
    descripcion:
      details.short_description?.replace(/<[^>]*>/g, "").trim() ||
      "Disponible en formato digital para PC con activación inmediata.",
    imagenes: screenshots.length > 0 ? screenshots : undefined,
  };
}

async function enrichFeaturedItems(items: SteamFeaturedItem[], limit: number): Promise<Juego[]> {
  const seen = new Set<number>();
  const clean = items.filter((item) => {
    if (!isRealGame(item) || seen.has(item.id)) return false;
    seen.add(item.id);
    return true;
  }).slice(0, limit);

  const enriched = await Promise.all(
    clean.map(async (item): Promise<Juego> => {
      const precio = Number(((item.final_price ?? 0) / 100).toFixed(2));
      const precioOriginal = Number(
        (((item.original_price ?? item.final_price ?? 0) / 100)).toFixed(2)
      );
      const discount = item.discount_percent ?? 0;
      const tiempoRestante = formatExpiration(item.discount_expiration);

      const details = await fetchSteamAppDetails(item.id);
      if (details) {
        return mapDetailsToJuego(details, {
          precio,
          precio_original: precioOriginal,
          oferta_aplicada: discount,
          tiempo_restante: tiempoRestante,
        });
      }

      return {
        _id: `steam-${item.id}`,
        titulo: item.name,
        genero: "Acción · Aventura",
        precio,
        precio_original: precioOriginal,
        oferta: discount > 0 ? 1 : 0,
        oferta_aplicada: discount,
        foto: steamHeaderUrl(item.id, item.header_image || item.large_capsule_image),
        demo_disponible: false,
        dlc: false,
        stock: true,
        tiempo_restante: tiempoRestante,
        descripcion:
          "Edición digital para PC con entrega instantánea y soporte oficial.",
      };
    })
  );

  return enriched;
}

async function fetchFeaturedCategories(): Promise<SteamFeaturedResponse | null> {
  return (await fetchWithTimeout(
    "https://store.steampowered.com/api/featuredcategories?cc=es&l=spanish",
    1800
  )) as SteamFeaturedResponse | null;
}

export async function getSteamTrendingGames(limit = 9): Promise<Juego[] | null> {
  const featured = await fetchFeaturedCategories();
  if (!featured) return null;
  const combined = [
    ...(featured.top_sellers?.items ?? []),
    ...(featured.specials?.items ?? []),
  ];
  const games = await enrichFeaturedItems(combined, limit);
  return games.length > 0 ? games : null;
}

export async function getSteamSpecialGames(limit = 8): Promise<Juego[] | null> {
  const featured = await fetchFeaturedCategories();
  if (!featured?.specials?.items) return null;
  const games = await enrichFeaturedItems(featured.specials.items, limit);
  return games.length > 0 ? games : null;
}

export async function getSteamUpcomingGames(): Promise<Juego[] | null> {
  const results = await Promise.all(
    UPCOMING_APP_IDS.map((id) => fetchSteamAppDetails(id))
  );
  const games = results
    .filter((d): d is SteamAppDetailsData => Boolean(d))
    .map((details) => {
      const mapped = mapDetailsToJuego(details);
      return {
        ...mapped,
        fecha: details.release_date?.date || "2027",
      };
    });
  return games.length > 0 ? games : null;
}

export async function searchSteamGames(query: string): Promise<Juego[] | null> {
  const trimmed = query.trim();
  if (!trimmed) return [];

  const data = (await fetchWithTimeout(
    `https://store.steampowered.com/api/storesearch/?term=${encodeURIComponent(trimmed)}&l=spanish&cc=es`,
    600
  )) as { items?: SteamSearchItem[] } | null;

  if (!data?.items) return null;

  return data.items
    .filter((item) => isRealGame({ name: item.name, final_price: item.price?.final }))
    .slice(0, 12)
    .map((item) => {
      const finalPrice = item.price ? Number((item.price.final / 100).toFixed(2)) : 0;
      const initialPrice = item.price
        ? Number((item.price.initial / 100).toFixed(2))
        : finalPrice;
      const discount =
        initialPrice > finalPrice && initialPrice > 0
          ? Math.round(((initialPrice - finalPrice) / initialPrice) * 100)
          : 0;

      return {
        _id: `steam-${item.id}`,
        titulo: item.name,
        genero: "PC · Steam",
        precio: finalPrice,
        precio_original: initialPrice,
        oferta: discount > 0 ? 1 : 0,
        oferta_aplicada: discount,
        foto: item.tiny_image || steamHeaderUrl(item.id),
        demo_disponible: false,
        dlc: false,
        stock: true,
        descripcion: "Juego digital para PC disponible en GojoGames.",
      };
    });
}

export async function getSteamGameById(id: string): Promise<Juego | null> {
  const match = id.match(/^steam-(\d+)$/);
  if (!match) return null;
  const appId = Number(match[1]);
  if (!Number.isFinite(appId)) return null;

  const details = await fetchSteamAppDetails(appId);
  if (!details) return null;
  return mapDetailsToJuego(details);
}
