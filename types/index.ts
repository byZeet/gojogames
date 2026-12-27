export interface Juego {
  _id: string;
  titulo: string;
  genero: string;
  precio: number;
  foto: string;
  demo_disponible: boolean;
  dlc: boolean;
  oferta: number | boolean;
  oferta_aplicada: number;
  precio_original: number;
  stock: boolean;
  tiempo_restante?: string;
  fecha?: string;
  descripcion: string;
  imagenes?: string[];
}

export interface CartItem extends Juego {
  cantidad: number;
}

export interface OrderGameItem {
  titulo: string;
  precio: number;
  foto: string;
  cantidad: number;
}

export interface Order {
  _id: string;
  clerkId: string;
  compra_juego: OrderGameItem[];
  precio_total: number;
  createdAt?: string;
}
