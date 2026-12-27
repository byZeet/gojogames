"use server";

import mongoose from "mongoose";
import { isDatabaseConfigured, mongoConnect } from "../connection";
import Juego from "../models/juego.model";
import { MOCK_GAMES } from "../mockGames";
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
  if (!isDatabaseConfigured()) {
    return MOCK_GAMES.filter((g) => !g.fecha).slice(0, 8);
  }

  try {
    await mongoConnect();
    const juegos = await Juego.find({ fecha: { $in: [null, undefined, ""] } })
      .limit(8)
      .lean();
    if (juegos.length > 0) {
      return juegos.map((j) => normalizeJuego(j as unknown as Record<string, unknown>));
    }
    const fallbackJuegos = await Juego.find().limit(8).lean();
    return fallbackJuegos.map((j) => normalizeJuego(j as unknown as Record<string, unknown>));
  } catch (error) {
    console.error("Error obteniendo juegos:", error);
    return MOCK_GAMES.filter((g) => !g.fecha).slice(0, 8);
  }
}

export async function getJuegosBuscar(busqueda: string): Promise<JuegoType[]> {
  const query = busqueda.trim();
  if (!query) return [];

  if (!isDatabaseConfigured()) {
    const lower = query.toLowerCase();
    return MOCK_GAMES.filter(
      (g) =>
        g.titulo.toLowerCase().includes(lower) ||
        g.genero.toLowerCase().includes(lower)
    ).slice(0, 24);
  }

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
    return juegos.map((j) => normalizeJuego(j as unknown as Record<string, unknown>));
  } catch (error) {
    console.error("Error buscando juegos:", error);
    return [];
  }
}

export async function getJuegosOferta(): Promise<JuegoType[]> {
  if (!isDatabaseConfigured()) {
    return MOCK_GAMES.filter((g) => Boolean(g.oferta) && Number(g.oferta) > 0).slice(0, 8);
  }

  try {
    await mongoConnect();
    const juegos = await Juego.find({
      $or: [{ oferta: { $gt: 0 } }, { oferta: true }],
    })
      .limit(8)
      .lean();
    return juegos.map((j) => normalizeJuego(j as unknown as Record<string, unknown>));
  } catch (error) {
    console.error("Error obteniendo ofertas:", error);
    return MOCK_GAMES.filter((g) => Boolean(g.oferta) && Number(g.oferta) > 0).slice(0, 8);
  }
}

export async function getJuegosProximos(): Promise<JuegoType[]> {
  if (!isDatabaseConfigured()) {
    return MOCK_GAMES.filter((g) => Boolean(g.fecha)).slice(0, 8);
  }

  try {
    await mongoConnect();
    const juegos = await Juego.find({ fecha: { $exists: true, $nin: [null, ""] } })
      .limit(8)
      .lean();
    return juegos.map((j) => normalizeJuego(j as unknown as Record<string, unknown>));
  } catch (error) {
    console.error("Error obteniendo próximos lanzamientos:", error);
    return MOCK_GAMES.filter((g) => Boolean(g.fecha)).slice(0, 8);
  }
}

export async function getJuegoById(id: string): Promise<JuegoType | null> {
  if (!isDatabaseConfigured()) {
    return MOCK_GAMES.find((g) => g._id === id) ?? null;
  }

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return MOCK_GAMES.find((g) => g._id === id) ?? null;
  }

  try {
    await mongoConnect();
    const game = await Juego.findById(id).lean();
    if (!game) return null;
    return normalizeJuego(game as unknown as Record<string, unknown>);
  } catch (error) {
    console.error("Error obteniendo juego por ID:", error);
    return MOCK_GAMES.find((g) => g._id === id) ?? null;
  }
}

export async function getJuegosSugeridos(excludeId: string, limit = 12): Promise<JuegoType[]> {
  if (!isDatabaseConfigured()) {
    return MOCK_GAMES.filter((g) => g._id !== excludeId).slice(0, limit);
  }

  try {
    await mongoConnect();
    const filter = mongoose.Types.ObjectId.isValid(excludeId)
      ? { _id: { $ne: excludeId } }
      : {};
    const suggested = await Juego.find(filter).limit(limit).lean();
    return suggested.map((j) => normalizeJuego(j as unknown as Record<string, unknown>));
  } catch (error) {
    console.error("Error obteniendo juegos sugeridos:", error);
    return MOCK_GAMES.filter((g) => g._id !== excludeId).slice(0, limit);
  }
}
