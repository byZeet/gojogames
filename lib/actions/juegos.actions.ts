"use server";

import mongoose from "mongoose";
import { isDatabaseConfigured, mongoConnect } from "../connection";
import Juego from "../models/juego.model";
import { MOCK_GAMES } from "../mockGames";
import {
  getSteamGameById,
  getSteamSpecialGames,
  getSteamTrendingGames,
  getSteamUpcomingGames,
  searchSteamGames,
} from "../steamApi";
import { Juego as JuegoType } from "@/types";

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function normalizeJuego(doc: Record<string, unknown>): JuegoType {
  const rawOferta = doc.oferta;
  const oferta =
    typeof rawOferta === "number"
      ? rawOferta
      : typeof rawOferta === "boolean"
        ? rawOferta
        : 0;

  return {
    _id: String(doc._id ?? ""),
    titulo: String(doc.titulo ?? ""),
    genero: String(doc.genero ?? ""),
    precio: Number(doc.precio ?? 0),
    foto: String(doc.foto ?? "/assets/img/wallpaper2.webp"),
    demo_disponible: Boolean(doc.demo_disponible),
    dlc: Boolean(doc.dlc),
    oferta,
    oferta_aplicada: Number(doc.oferta_aplicada ?? 0),
    precio_original: Number(doc.precio_original ?? doc.precio ?? 0),
    stock: doc.stock !== undefined ? Boolean(doc.stock) : true,
    tiempo_restante: doc.tiempo_restante ? String(doc.tiempo_restante) : undefined,
    fecha: doc.fecha ? String(doc.fecha) : undefined,
    descripcion: String(doc.descripcion ?? doc.descipcion ?? ""),
    imagenes: Array.isArray(doc.imagenes) ? doc.imagenes.map(String) : undefined,
  };
}

export async function getJuegos(): Promise<JuegoType[]> {
  if (isDatabaseConfigured()) {
    try {
      await mongoConnect();
      const juegos = await Juego.find({ fecha: { $in: [null, undefined, ""] } })
        .limit(9)
        .lean();
      if (juegos.length > 0) {
        return juegos.map((j) => normalizeJuego(j as unknown as Record<string, unknown>));
      }
      const fallbackJuegos = await Juego.find().limit(9).lean();
      if (fallbackJuegos.length > 0) {
        return fallbackJuegos.map((j) =>
          normalizeJuego(j as unknown as Record<string, unknown>)
        );
      }
    } catch (error) {
      console.error("Error obteniendo juegos de MongoDB:", error);
    }
  }

  const steamGames = await getSteamTrendingGames(9);
  if (steamGames && steamGames.length > 0) {
    return steamGames;
  }

  return MOCK_GAMES.filter((g) => !g.fecha).slice(0, 9);
}

export async function getJuegosBuscar(busqueda: string): Promise<JuegoType[]> {
  const query = busqueda.trim();
  if (!query) return [];

  if (isDatabaseConfigured()) {
    try {
      await mongoConnect();
      const safePattern = escapeRegex(query);
      const juegos = await Juego.find({
        $or: [
          { titulo: { $regex: safePattern, $options: "i" } },
          { genero: { $regex: safePattern, $options: "i" } },
        ],
      })
        .limit(24)
        .lean();
      if (juegos.length > 0) {
        return juegos.map((j) => normalizeJuego(j as unknown as Record<string, unknown>));
      }
    } catch (error) {
      console.error("Error buscando juegos en MongoDB:", error);
    }
  }

  const steamResults = await searchSteamGames(query);
  if (steamResults && steamResults.length > 0) {
    return steamResults;
  }

  const lower = query.toLowerCase();
  return MOCK_GAMES.filter(
    (g) =>
      g.titulo.toLowerCase().includes(lower) ||
      g.genero.toLowerCase().includes(lower)
  ).slice(0, 12);
}

export async function getJuegosOferta(): Promise<JuegoType[]> {
  if (isDatabaseConfigured()) {
    try {
      await mongoConnect();
      const juegos = await Juego.find({
        $or: [{ oferta: { $gt: 0 } }, { oferta: true }],
      })
        .limit(8)
        .lean();
      if (juegos.length > 0) {
        return juegos.map((j) => normalizeJuego(j as unknown as Record<string, unknown>));
      }
    } catch (error) {
      console.error("Error obteniendo ofertas de MongoDB:", error);
    }
  }

  const steamSpecials = await getSteamSpecialGames(8);
  if (steamSpecials && steamSpecials.length > 0) {
    return steamSpecials;
  }

  return MOCK_GAMES.filter((g) => Boolean(g.oferta) && Number(g.oferta) > 0).slice(0, 8);
}

export async function getJuegosProximos(): Promise<JuegoType[]> {
  if (isDatabaseConfigured()) {
    try {
      await mongoConnect();
      const juegos = await Juego.find({ fecha: { $exists: true, $nin: [null, ""] } })
        .limit(8)
        .lean();
      if (juegos.length > 0) {
        return juegos.map((j) => normalizeJuego(j as unknown as Record<string, unknown>));
      }
    } catch (error) {
      console.error("Error obteniendo próximos lanzamientos de MongoDB:", error);
    }
  }

  const steamUpcoming = await getSteamUpcomingGames();
  if (steamUpcoming && steamUpcoming.length > 0) {
    return steamUpcoming;
  }

  return MOCK_GAMES.filter((g) => Boolean(g.fecha)).slice(0, 4);
}

export async function getJuegoById(id: string): Promise<JuegoType | null> {
  if (id.startsWith("steam-")) {
    const steamGame = await getSteamGameById(id);
    if (steamGame) return steamGame;
    return MOCK_GAMES.find((g) => g._id === id) ?? null;
  }

  if (isDatabaseConfigured() && mongoose.Types.ObjectId.isValid(id)) {
    try {
      await mongoConnect();
      const game = await Juego.findById(id).lean();
      if (game) {
        return normalizeJuego(game as unknown as Record<string, unknown>);
      }
    } catch (error) {
      console.error("Error obteniendo juego por ID:", error);
    }
  }

  return MOCK_GAMES.find((g) => g._id === id) ?? null;
}

export async function getJuegosSugeridos(excludeId: string, limit = 10): Promise<JuegoType[]> {
  if (isDatabaseConfigured()) {
    try {
      await mongoConnect();
      const filter = mongoose.Types.ObjectId.isValid(excludeId)
        ? { _id: { $ne: excludeId } }
        : {};
      const suggested = await Juego.find(filter).limit(limit).lean();
      if (suggested.length > 0) {
        return suggested.map((j) =>
          normalizeJuego(j as unknown as Record<string, unknown>)
        );
      }
    } catch (error) {
      console.error("Error obteniendo juegos sugeridos:", error);
    }
  }

  const steamTrending = await getSteamTrendingGames(limit + 1);
  if (steamTrending && steamTrending.length > 0) {
    return steamTrending.filter((g) => g._id !== excludeId).slice(0, limit);
  }

  return MOCK_GAMES.filter((g) => g._id !== excludeId).slice(0, limit);
}
