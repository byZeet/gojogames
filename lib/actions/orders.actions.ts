"use server";

import { isDatabaseConfigured, mongoConnect } from "../connection";
import Order from "../models/orders.model";
import { Order as OrderType, OrderGameItem } from "@/types";

export async function createOrders(
  clerkId: string,
  compra_juego: OrderGameItem[],
  precio_total: number
): Promise<{ persistedInDb: boolean; order: OrderType }> {
  if (!clerkId || !Array.isArray(compra_juego) || compra_juego.length === 0) {
    throw new Error("Datos de pedido inválidos");
  }

  const computedTotal = Number(
    compra_juego
      .reduce((acc, item) => acc + Math.max(0, Number(item.precio)) * Math.max(1, Number(item.cantidad)), 0)
      .toFixed(2)
  );
  const finalTotal = Number.isFinite(computedTotal) ? computedTotal : Math.max(0, precio_total);

  if (!isDatabaseConfigured()) {
    return {
      persistedInDb: false,
      order: {
        _id: `DEMO-${Date.now().toString(36).toUpperCase()}`,
        clerkId,
        compra_juego,
        precio_total: finalTotal,
        createdAt: new Date().toISOString(),
      },
    };
  }

  try {
    await mongoConnect();
    const order = await Order.create({
      clerkId,
      compra_juego,
      precio_total: finalTotal,
    });
    return {
      persistedInDb: true,
      order: JSON.parse(JSON.stringify(order.toObject())) as OrderType,
    };
  } catch (error) {
    console.error("Error creando pedido:", error);
    throw new Error("Error creating order");
  }
}

export async function getOrdersByClerkId(clerkId: string): Promise<OrderType[]> {
  if (!clerkId) return [];

  if (!isDatabaseConfigured()) {
    return [];
  }

  try {
    await mongoConnect();
    const orders = await Order.find({ clerkId }).sort({ createdAt: -1 }).lean();
    return JSON.parse(JSON.stringify(orders)) as OrderType[];
  } catch (error) {
    console.error("Error recuperando pedidos:", error);
    return [];
  }
}
