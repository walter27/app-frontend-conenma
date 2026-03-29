export type OrdenEstado = 'pendiente' | 'pagada' | 'cancelada';

export interface OrdenItem {
  productoId: string;
  nombre: string;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
}

export interface Orden {
  id: string;
  clienteId: string;
  items: OrdenItem[];
  subtotal: number;
  descuento: number;
  total: number;
  estado: OrdenEstado;
  fecha: Date;
  createdAt: Date;
  updatedAt: Date;
}
