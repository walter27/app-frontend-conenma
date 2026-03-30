import { Injectable, Inject, Optional } from '@angular/core';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { CuentaCobrarService } from './cuenta-cobrar.service';
import { ClienteService } from './cliente.service';
import { OrdenService } from './orden.service';
import {
  ReporteFiltros,
  ReporteGeneralCxc,
  ReporteDetalleCxc,
  ReporteNegocio,
  ReporteCuentaItem,
  ReportePagoItem,
  OrdenEstado
} from '../models';
import { formatCurrency, formatDate, formatDateFile } from '../utils/format.utils';

/**
 * Token de inyección para configuración del negocio
 */
export const REPORTE_NEGOCIO_CONFIG = {
  providedIn: 'root',
  factory: () => ({
    nombre: 'CONENMA',
    ruc: '1790000000001'
  })
};

@Injectable({
  providedIn: 'root'
})
export class ReportesService {
  private negocio: ReporteNegocio;

  constructor(
    private cuentaCobrarService: CuentaCobrarService,
    private clienteService: ClienteService,
    private ordenService: OrdenService,
    @Optional() @Inject(REPORTE_NEGOCIO_CONFIG) negocioConfig?: ReporteNegocio
  ) {
    this.negocio = negocioConfig || { nombre: 'CONENMA', ruc: '1790000000001' };
  }

  /**
   * Genera reporte general de cuentas por cobrar
   * REP-001 a REP-005
   */
  generarReporteGeneralCxc(filtros: ReporteFiltros): ReporteGeneralCxc {
    // Obtener todas las cuentas
    let cuentas = this.cuentaCobrarService.getAll();

    // Cargar clientes y ordenes en batch para evitar N+1
    const clientes = this.clienteService.getAll();
    const clientesMap = new Map(clientes.map(c => [c.id, c]));
    const ordenes = this.ordenService.getAll();
    const ordenesMap = new Map(ordenes.map(o => [o.id, o]));

    // Aplicar filtros
    if (filtros.estado && filtros.estado !== 'todas') {
      cuentas = cuentas.filter(c => c.estado === filtros.estado);
    }

    // Normalizar fechas para evitar timezone issues
    const normalizeDate = (d: Date | string): Date => {
      const date = new Date(d);
      return new Date(date.getFullYear(), date.getMonth(), date.getDate());
    };

    if (filtros.fechaDesde) {
      const fechaDesde = normalizeDate(filtros.fechaDesde);
      cuentas = cuentas.filter(c => normalizeDate(c.fechaVencimiento) >= fechaDesde);
    }

    if (filtros.fechaHasta) {
      const fechaHasta = normalizeDate(filtros.fechaHasta);
      fechaHasta.setHours(23, 59, 59, 999);
      cuentas = cuentas.filter(c => normalizeDate(c.fechaVencimiento) <= fechaHasta);
    }

    // Calcular resumen en una sola pasada
    let montoTotal = 0;
    let pendiente = 0;
    let parcial = 0;
    let vencida = 0;
    let pagada = 0;

    for (const c of cuentas) {
      montoTotal += c.montoOriginal || 0;
      if (c.estado === 'pendiente') pendiente += c.saldo || 0;
      else if (c.estado === 'parcial') parcial += c.saldo || 0;
      else if (c.estado === 'vencida') vencida += c.saldo || 0;
      else if (c.estado === 'pagada') pagada += c.montoOriginal || 0;
    }

    const resumen = {
      totalCuentas: cuentas.length,
      montoTotal,
      pendiente,
      parcial,
      vencida,
      pagada
    };

    // Mapear cuentas para la tabla usando los mapas
    const cuentasItems = cuentas.map((c, index) => {
      const cliente = clientesMap.get(c.clienteId);
      const orden = ordenesMap.get(c.ordenId);
      return {
        numero: index + 1,
        cliente: cliente?.razonSocial || 'Desconocido',
        orden: orden ? orden.id.slice(0, 8) : 'N/A',
        vencimiento: c.fechaVencimiento,
        estado: this.getEstadoLabel(c.estado) as 'pendiente' | 'parcial' | 'pagada' | 'vencida',
        saldo: c.saldo
      };
    });

    return {
      negocio: this.negocio,
      fechaEmision: new Date(),
      filtros,
      resumen,
      cuentas: cuentasItems
    };
  }

  /**
   * Genera reporte detallado de una cuenta por cobrar
   * REP-006 a REP-012
   */
  generarReporteDetalleCxc(cuentaId: string): ReporteDetalleCxc | null {
    const cuenta = this.cuentaCobrarService.getById(cuentaId);
    if (!cuenta) return null;

    const cliente = this.clienteService.getById(cuenta.clienteId);
    const orden = this.ordenService.getById(cuenta.ordenId);

    // Mapear pagos
    const pagos = cuenta.pagos.map((p, index) => ({
      numero: index + 1,
      fecha: p.fecha,
      metodo: this.getMetodoLabel(p.metodo) as 'efectivo' | 'transferencia' | 'otro',
      monto: p.monto
    }));

    return {
      negocio: this.negocio,
      numeroCxC: cuenta.id.slice(0, 13).toUpperCase(),
      fechaEmision: new Date(),
      cliente: {
        nombre: cliente?.razonSocial || 'Desconocido',
        ruc: cliente?.numeroIdentificacion || 'N/A',
        direccion: cliente?.direccion || 'N/A',
        telefono: cliente?.telefono || 'N/A'
      },
      orden: {
        numero: orden?.id.slice(0, 8).toUpperCase() || 'N/A',
        fecha: orden?.fecha || new Date(),
        estado: (orden?.estado || 'pendiente') as OrdenEstado
      },
      detalle: {
        montoOriginal: cuenta.montoOriginal,
        montoPagado: cuenta.montoPagado,
        saldo: cuenta.saldo,
        fechaVencimiento: cuenta.fechaVencimiento,
        estado: this.getEstadoLabel(cuenta.estado) as 'pendiente' | 'parcial' | 'pagada' | 'vencida'
      },
      pagos
    };
  }

  /**
   * Descarga PDF de reporte general
   */
  descargarPdfGeneral(reporte: ReporteGeneralCxc): void {
    try {
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.getWidth();

      // Encabezado
      doc.setFontSize(18);
      doc.setFont('helvetica', 'bold');
      doc.text(reporte.negocio.nombre, pageWidth / 2, 20, { align: 'center' });

      doc.setFontSize(12);
      doc.setFont('helvetica', 'normal');
      doc.text('Sistema de Gestión Comercial', pageWidth / 2, 28, { align: 'center' });
      doc.text(`RUC: ${reporte.negocio.ruc}`, pageWidth / 2, 34, { align: 'center' });

      // Título del reporte
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text('REPORTE DE CUENTAS POR COBRAR', pageWidth / 2, 48, { align: 'center' });

      // Fecha de emisión
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      const fechaStr = formatDate(reporte.fechaEmision);
      doc.text(`Fecha de emisión: ${fechaStr}`, 14, 56);

      // Filtros aplicados
      let filtrosText = 'Filtros: ';
      if (reporte.filtros.estado) {
        filtrosText += `Estado: ${reporte.filtros.estado === 'todas' ? 'Todas' : reporte.filtros.estado}`;
      }
      if (reporte.filtros.fechaDesde || reporte.filtros.fechaHasta) {
        const desde = reporte.filtros.fechaDesde ? formatDate(reporte.filtros.fechaDesde) : 'Inicio';
        const hasta = reporte.filtros.fechaHasta ? formatDate(reporte.filtros.fechaHasta) : 'Fin';
        filtrosText += ` | Período: ${desde} - ${hasta}`;
      }
      doc.text(filtrosText, 14, 62);

      // Resumen
      doc.setFontSize(11);
      doc.setFont('helvetica', 'bold');
      doc.text('RESUMEN', 14, 74);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);

      const res = reporte.resumen;
      const summaryY = 80;
      doc.text(`Total de Cuentas: ${res.totalCuentas}`, 14, summaryY);
      doc.text(`Monto Total: ${formatCurrency(res.montoTotal)}`, 14, summaryY + 6);
      doc.text(`Pendiente: ${formatCurrency(res.pendiente)}`, 14, summaryY + 12);
      doc.text(`Parcial: ${formatCurrency(res.parcial)}`, 100, summaryY);
      doc.text(`Vencidas: ${formatCurrency(res.vencida)}`, 100, summaryY + 6);
      doc.text(`Pagadas: ${formatCurrency(res.pagada)}`, 100, summaryY + 12);

      // Tabla de cuentas
      const tableData: string[][] = reporte.cuentas.map((c: ReporteCuentaItem) => [
        c.numero.toString(),
        c.cliente,
        c.orden,
        formatDate(c.vencimiento),
        c.estado,
        formatCurrency(c.saldo)
      ]);

      autoTable(doc, {
        startY: 100,
        head: [['#', 'Cliente', 'Orden', 'Vencimiento', 'Estado', 'Saldo']],
        body: tableData,
        theme: 'striped',
        headStyles: { fillColor: [79, 70, 229] },
        foot: [['', '', '', '', 'Total:', formatCurrency(res.montoTotal)]],
        footStyles: { fillColor: [229, 231, 235] }
      });

      // Pie de página
      const pageCount = doc.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.text(
          `Página ${i} de ${pageCount}`,
          pageWidth / 2,
          doc.internal.pageSize.getHeight() - 10,
          { align: 'center' }
        );
      }

      // Descargar
      doc.save(`reporte-cxc-${formatDateFile(reporte.fechaEmision)}.pdf`);
    } catch (error) {
      console.error('Error al generar PDF:', error);
      throw new Error('Error al generar el PDF. Por favor intente nuevamente.');
    }
  }

  /**
   * Descarga PDF de reporte detallado
   */
  descargarPdfDetalle(reporte: ReporteDetalleCxc): void {
    try {
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.getWidth();
      let y = 20;

      // Encabezado
      doc.setFontSize(18);
      doc.setFont('helvetica', 'bold');
      doc.text(reporte.negocio.nombre, pageWidth / 2, y, { align: 'center' });
      y += 8;

      doc.setFontSize(12);
      doc.setFont('helvetica', 'normal');
      doc.text('Sistema de Gestión Comercial', pageWidth / 2, y, { align: 'center' });
      y += 6;
      doc.text(`RUC: ${reporte.negocio.ruc}`, pageWidth / 2, y, { align: 'center' });
      y += 14;

      // Título
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text('COMPROBANTE DE CUENTA POR COBRAR', pageWidth / 2, y, { align: 'center' });
      y += 8;
      doc.setFontSize(11);
      doc.text(`No. CxC: ${reporte.numeroCxC}`, pageWidth / 2, y, { align: 'center' });
      y += 12;

      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.text(`Fecha de emisión: ${formatDate(reporte.fechaEmision)}`, 14, y);
      y += 15;

      // Datos del cliente
      doc.setFontSize(11);
      doc.setFont('helvetica', 'bold');
      doc.text('CLIENTE', 14, y);
      y += 6;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.text(`Nombre/Razón Social: ${reporte.cliente.nombre}`, 14, y);
      y += 6;
      doc.text(`RUC/CI: ${reporte.cliente.ruc}`, 14, y);
      y += 6;
      doc.text(`Dirección: ${reporte.cliente.direccion}`, 14, y);
      y += 6;
      doc.text(`Teléfono: ${reporte.cliente.telefono}`, 14, y);
      y += 15;

      // Datos de la orden
      doc.setFontSize(11);
      doc.setFont('helvetica', 'bold');
      doc.text('ORDEN ASOCIADA', 14, y);
      y += 6;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.text(`No. Orden: ${reporte.orden.numero}`, 14, y);
      y += 6;
      doc.text(`Fecha orden: ${formatDate(reporte.orden.fecha)}`, 14, y);
      y += 6;
      doc.text(`Estado orden: ${reporte.orden.estado}`, 14, y);
      y += 15;

      // Detalle del monto
      doc.setFontSize(11);
      doc.setFont('helvetica', 'bold');
      doc.text('DETALLE', 14, y);
      y += 8;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      
      const det = reporte.detalle;
      doc.text(`Monto Original: ${formatCurrency(det.montoOriginal)}`, 14, y);
      y += 6;
      doc.text(`(-) Pagos realizados: ${formatCurrency(det.montoPagado)}`, 14, y);
      y += 8;
      
      doc.setFont('helvetica', 'bold');
      doc.text(`SALDO PENDIENTE: ${formatCurrency(det.saldo)}`, 14, y);
      y += 10;
      
      doc.setFont('helvetica', 'normal');
      doc.text(`Fecha de vencimiento: ${formatDate(det.fechaVencimiento)}`, 14, y);
      y += 6;
      doc.text(`Estado actual: ${det.estado}`, 14, y);
      y += 15;

      // Historial de pagos
      if (reporte.pagos.length > 0) {
        doc.setFontSize(11);
        doc.setFont('helvetica', 'bold');
        doc.text('HISTORIAL DE PAGOS', 14, y);
        y += 8;

        const pagosData: string[][] = reporte.pagos.map((p: ReportePagoItem) => [
          `#${p.numero}`,
          formatDate(p.fecha),
          p.metodo,
          formatCurrency(p.monto)
        ]);

        autoTable(doc, {
          startY: y,
          head: [['#', 'Fecha', 'Método', 'Monto']],
          body: pagosData,
          theme: 'striped',
          headStyles: { fillColor: [79, 70, 229] },
          foot: [['', '', 'TOTAL:', formatCurrency(det.montoPagado)]],
          footStyles: { fillColor: [229, 231, 235] }
        });
      } else {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(10);
        doc.text('No hay pagos registrados', 14, y);
      }

      // Pie de página
      const pageCount = doc.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.text(
          `Página ${i} de ${pageCount}`,
          pageWidth / 2,
          doc.internal.pageSize.getHeight() - 10,
          { align: 'center' }
        );
      }

      // Descargar
      doc.save(`cxc-detalle-${reporte.numeroCxC}.pdf`);
    } catch (error) {
      console.error('Error al generar PDF:', error);
      throw new Error('Error al generar el PDF. Por favor intente nuevamente.');
    }
  }

  private getEstadoLabel(estado: string): string {
    const labels: Record<string, string> = {
      pendiente: 'Pendiente',
      parcial: 'Parcial',
      pagada: 'Pagada',
      vencida: 'Vencida'
    };
    return labels[estado] || estado;
  }

  private getMetodoLabel(metodo: string): string {
    const labels: Record<string, string> = {
      efectivo: 'Efectivo',
      transferencia: 'Transferencia',
      otro: 'Otro'
    };
    return labels[metodo] || metodo;
  }
}
