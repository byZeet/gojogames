import { Schema, model, models } from "mongoose";

const orderSchema = new Schema(
  {
    clerkId: {
      type: String,
      required: true,
      index: true,
    },
    compra_juego: [
      {
        titulo: { type: String, required: true },
        precio: { type: Number, required: true, min: 0 },
        foto: { type: String, required: true },
        cantidad: { type: Number, required: true, min: 1 },
      },
    ],
    precio_total: { type: Number, required: true, min: 0 },
  },
  {
    timestamps: true,
    toObject: { virtuals: true },
    toJSON: { virtuals: true },
  }
);

const Order = models.Order || model("Order", orderSchema);

export default Order;
