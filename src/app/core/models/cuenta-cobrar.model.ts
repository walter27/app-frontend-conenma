export type CuentaCobrarEstado = 'pendiente' | 'parcial' | 'pagada' | 'vencida';
export type PagoMetodo = 'efectivo' | 'transferencia' | 'otro';

export interface Pago {
  id: string;
  monto: number;
  fecha: Date;
  metodo: PagoMetodo;
  observacion?: string;
}

export interface CuentaPorCobrar {
  id: string;
  ordenId: string;
  clienteId: string;
  montoOriginal: number;
  montoPagado: number;
  saldo: number;
  estado: CuentaCobrarEstado;
  fechaVencimiento: Date;
  pagos: Pago[];
  createdAt: Date;
  updatedAt: Date;
}
