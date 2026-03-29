export type TipoPersona = 'natural' | 'juridica';
export type EstadoContribuyente = 'activo' | 'suspendido' | 'cancelado';

export interface Cliente {
  id: string;
  tipoPersona: TipoPersona;
  razonSocial: string;
  nombreComercial?: string;
  numeroIdentificacion: string; // RUC 13 dígitos
  telefono: string;
  email: string;
  direccion: string;
  fechaDeclaracion: Date;
  estadoContribuyente: EstadoContribuyente;
  activo: boolean;
  createdAt: Date;
  updatedAt: Date;
}
