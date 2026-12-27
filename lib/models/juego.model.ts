import { Schema, model, models } from "mongoose";

const juegoSchema = new Schema({
  titulo: { type: String, required: true, index: true },
  descripcion: { type: String, required: false },
  descipcion: { type: String, required: false },
  genero: { type: String, required: true },
  precio: { type: Number, required: true },
  foto: { type: String, required: true },
  demo_disponible: { type: Boolean, default: false },
  dlc: { type: Boolean, default: false },
  oferta: { type: Schema.Types.Mixed, default: 0 },
  oferta_aplicada: { type: Number, default: 0 },
  precio_original: { type: Number, default: 0 },
  stock: { type: Boolean, default: true },
  tiempo_restante: { type: String, required: false },
  fecha: { type: String, required: false },
  imagenes: { type: [String], required: false },
});

const Juego = models.Juego || model("Juego", juegoSchema);

export default Juego;
