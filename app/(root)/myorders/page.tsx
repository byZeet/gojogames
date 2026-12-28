"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Download, Package } from "lucide-react";
import { getOrdersByClerkId } from "@/lib/actions/orders.actions";
import { useStore } from "@/context/StoreContext";
import Loader from "@/components/Loader/Loader";
import { Order } from "@/types";

const formatPrice = (num: number) => Number(num || 0).toFixed(2);

const formatDate = (dateStr?: string) => {
  const date = dateStr ? new Date(dateStr) : new Date();
  return Number.isNaN(date.getTime())
    ? new Date().toLocaleDateString("es-ES")
    : date.toLocaleDateString("es-ES");
};

const Orders = () => {
  const { userId, isLoaded, demoOrders, notify } = useStore();
  const [dbOrders, setDbOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const generateInvoice = async (order: Order) => {
    try {
      const { default: jsPDF } = await import("jspdf");
      await import("jspdf-autotable");

      const doc = new jsPDF();
      doc.setFontSize(18);
      doc.text("GojoGames", 14, 16);
      doc.setFontSize(11);
      doc.text(`Pedido #${order._id}`, 14, 25);
      doc.text(`Fecha: ${formatDate(order.createdAt)}`, 14, 32);

      const tableColumn = ["Juego", "Cantidad", "Precio unitario", "Total"];
      const tableRows = (order.compra_juego || []).map((juego) => [
        juego.titulo,
        String(juego.cantidad),
        `${formatPrice(juego.precio)}€`,
        `${formatPrice(juego.precio * juego.cantidad)}€`,
      ]);

      (doc as unknown as { autoTable: (opts: Record<string, unknown>) => void }).autoTable({
        head: [tableColumn],
        body: tableRows,
        startY: 40,
        theme: "grid",
        styles: { halign: "center" },
        headStyles: { fillColor: [59, 130, 246] },
      });

      const total = formatPrice(
        (order.compra_juego || []).reduce(
          (sum, juego) => sum + juego.precio * juego.cantidad,
          0
        )
      );
      const finalY =
        (doc as unknown as { lastAutoTable?: { finalY?: number } }).lastAutoTable
          ?.finalY ?? 70;
      doc.setFontSize(12);
      doc.text(`Total: ${total}€`, 14, finalY + 12);

      doc.save(`Factura_${order._id}.pdf`);
      notify("Factura descargada", "success");
    } catch (error) {
      console.error("Error generando factura:", error);
      notify("No se pudo generar la factura PDF", "error");
    }
  };

  useEffect(() => {
    let cancelled = false;

    const fetchOrders = async () => {
      if (!isLoaded) return;
      if (!userId) {
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const userOrders = await getOrdersByClerkId(userId);
        if (!cancelled) {
          setDbOrders(Array.isArray(userOrders) ? userOrders : []);
        }
      } catch (error) {
        console.error(error);
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchOrders();
    return () => {
      cancelled = true;
    };
  }, [userId, isLoaded]);

  const orders = useMemo(() => {
    const merged = [...demoOrders, ...dbOrders];
    const seen = new Set<string>();
    return merged.filter((order) => {
      if (seen.has(order._id)) return false;
      seen.add(order._id);
      return true;
    });
  }, [demoOrders, dbOrders]);

  return (
    <main className="min-h-screen bg-[#111113] pt-24 pb-16 px-4 sm:px-6 lg:px-10">
      <div className="max-w-[1100px] mx-auto space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 h-9 px-4 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.1] text-sm text-[#D4D4D8] hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={1.75} />
            <span>Volver a la tienda</span>
          </Link>
        </div>

        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-medium tracking-[-0.02em] text-[#F2F2F4]">
            Mis pedidos
          </h1>
          <p className="text-sm text-[#71717A] mt-1">
            Historial de compras y facturas descargables en PDF
          </p>
        </div>

        {loading ? (
          <Loader fullScreen={false} />
        ) : orders.length === 0 ? (
          <div className="rounded-2xl bg-[#18181B] border border-white/[0.08] p-12 text-center space-y-4">
            <Package className="w-10 h-10 text-[#71717A] mx-auto" strokeWidth={1.5} />
            <div className="space-y-1">
              <p className="text-base font-medium text-[#F2F2F4]">
                Todavía no tienes pedidos
              </p>
              <p className="text-sm text-[#71717A]">
                Añade algún juego al carrito para ver tu historial aquí.
              </p>
            </div>
            <Link
              href="/"
              className="inline-flex items-center justify-center h-10 px-5 rounded-xl bg-[#F2F2F4] hover:bg-white text-[#111113] text-sm font-medium transition-colors"
            >
              Explorar catálogo
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => {
              const items = order.compra_juego || [];
              const total = items.reduce(
                (acc, juego) => acc + juego.precio * juego.cantidad,
                0
              );

              return (
                <article
                  key={order._id}
                  className="rounded-2xl bg-[#18181B] border border-white/[0.08] overflow-hidden"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 border-b border-white/[0.06] bg-[#151518]">
                    <div className="flex items-center gap-3 text-xs font-mono text-[#A1A1AA] tabular-nums">
                      <span>#{order._id}</span>
                      <span className="text-white/20">·</span>
                      <span>{formatDate(order.createdAt)}</span>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-xs text-[#4CC38A]">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#4CC38A]" />
                      Completado
                    </span>
                  </div>

                  <div className="divide-y divide-white/[0.06]">
                    {items.map((juego, i) => (
                      <div
                        key={`${order._id}-${juego.titulo}-${i}`}
                        className="flex flex-col sm:flex-row sm:items-center gap-4 px-5 py-4"
                      >
                        <div className="relative w-full sm:w-32 aspect-video rounded-lg overflow-hidden bg-[#222226] shrink-0">
                          <Image
                            src={juego.foto}
                            alt={juego.titulo}
                            fill
                            sizes="128px"
                            className="object-cover"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h2 className="text-base font-medium text-[#F2F2F4] truncate">
                            {juego.titulo}
                          </h2>
                          <p className="text-xs font-mono text-[#71717A] mt-0.5 tabular-nums">
                            {juego.cantidad} × {formatPrice(juego.precio)}€
                          </p>
                        </div>
                        <p className="font-mono text-base font-medium tabular-nums text-[#F2F2F4] sm:text-right">
                          {formatPrice(juego.precio * juego.cantidad)}€
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="px-5 py-4 border-t border-white/[0.06] bg-[#151518] flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-baseline gap-4">
                      <span className="text-xs text-[#71717A]">
                        Impuestos (0.00%): 0.00€
                      </span>
                      <span className="text-sm text-[#A1A1AA]">
                        Total:{" "}
                        <strong className="font-mono text-base font-medium tabular-nums text-[#F2F2F4]">
                          {formatPrice(total)}€
                        </strong>
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => generateInvoice(order)}
                      className="h-9 px-4 rounded-full bg-[#222226] hover:bg-[#2A2A30] border border-white/[0.08] text-xs font-medium text-[#F2F2F4] inline-flex items-center gap-2 transition-colors"
                    >
                      <Download className="w-3.5 h-3.5 text-[#3B82F6]" strokeWidth={1.75} />
                      <span>Descargar factura PDF</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
};

export default Orders;
