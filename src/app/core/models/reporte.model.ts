/**
 * Modelos para Reportes PDF
 *basados en PRD v1.2 - REP-001 a REP-012
 */

export interface ReporteFiltros {
  estado?: 'todas' | 'pendiente' | 'parcial' | 'pagada' | 'vencida';
  fechaDesde?: Date | string;
  fechaHasta?: Date | string;
}

export interface ReporteNegocio {
  nombre: string;
  ruc: string;
}

export interface ReporteGeneralCxc {
  negocio: ReporteNegocio;
  fechaEmision: Date;
  filtros: ReporteFiltros;
  resumen: {
    totalCuentas: number;
    montoTotal: number;
    pendiente: number;
    parcial: number;
    vencida: number;
    pagada: number;
  };
  cuentas: ReporteCuentaItem[];
}

export interface ReporteCuentaItem {
  numero: number;
  cliente: string;
  orden: string;
  vencimiento: Date;
  estado: string;
  saldo: number;
}

export interface ReporteDetalleCxc {
  negocio: ReporteNegocio;
  numeroCxC: string;
  fechaEmision: Date;
  cliente: {
    nombre: string;
    ruc: string;
    direccion: string;
    telefono: string;
  };
  orden: {
    numero: string;
    fecha: Date;
    estado: string;
  };
  detalle: {
    montoOriginal: number;
    montoPagado: number;
    saldo: number;
    fechaVencimiento: Date;
    estado: string;
  };
  pagos: ReportePagoItem[];
}

export interface ReportePagoItem {
  numero: number;
  fecha: Date;
  metodo: string;
  monto: number;
}
