import { Injectable } from '@angular/core';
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
  ReportePagoItem
} from '../models';

@Injectable({
  providedIn: 'root'
})
export class ReportesService {
  // Datos del negocio - en producción esto vendría de configuración
  private negocio: ReporteNegocio = {
    nombre: 'CONENMA',
    ruc: '1790000000001'
  };

  constructor(
    private cuentaCobrarService: CuentaCobrarService,
    private clienteService: ClienteService,
    private ordenService: OrdenService
  ) {}

  /**
   * Genera reporte general de cuentas por cobrar
   * REP-001 a REP-005
   */
  generarReporteGeneralCxc(filtros: ReporteFiltros): ReporteGeneralCxc {
    // Obtener todas las cuentas
    let cuentas = this.cuentaCobrarService.getAll();

    // Aplicar filtros
    if (filtros.estado && filtros.estado !== 'todas') {
      cuentas = cuentas.filter(c => c.estado === filtros.estado);
    }

    if (filtros.fechaDesde) {
      const fechaDesde = new Date(filtros.fechaDesde);
      fechaDesde.setHours(0, 0, 0, 0);
      cuentas = cuentas.filter(c => new Date(c.fechaVencimiento) >= fechaDesde);
    }

    if (filtros.fechaHasta) {
      const fechaHasta = new Date(filtros.fechaHasta);
      fechaHasta.setHours(23, 59, 59, 999);
      cuentas = cuentas.filter(c => new Date(c.fechaVencimiento) <= fechaHasta);
    }

    // Calcular resumen
    const resumen = {
      totalCuentas: cuentas.length,
      montoTotal: cuentas.reduce((sum, c) => sum + c.montoOriginal, 0),
      pendiente: cuentas.filter(c => c.estado === 'pendiente').reduce((sum, c) => sum + c.saldo, 0),
      parcial: cuentas.filter(c => c.estado === 'parcial').reduce((sum, c) => sum + c.saldo, 0),
      vencida: cuentas.filter(c => c.estado === 'vencida').reduce((sum, c) => sum + c.saldo, 0),
      pagada: cuentas.filter(c => c.estado === 'pagada').reduce((sum, c) => sum + c.montoOriginal, 0)
    };

    // Mapear cuentas para la tabla
    const cuentasItems = cuentas.map((c, index) => {
      const cliente = this.clienteService.getById(c.clienteId);
      const orden = this.ordenService.getById(c.ordenId);
      return {
        numero: index + 1,
        cliente: cliente?.razonSocial || 'Desconocido',
        orden: orden ? orden.id.slice(0, 8) : 'N/A',
        vencimiento: c.fechaVencimiento,
        estado: this.getEstadoLabel(c.estado),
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
      metodo: this.getMetodoLabel(p.metodo),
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
        estado: orden?.estado || 'N/A'
      },
      detalle: {
        montoOriginal: cuenta.montoOriginal,
        montoPagado: cuenta.montoPagado,
        saldo: cuenta.saldo,
        fechaVencimiento: cuenta.fechaVencimiento,
        estado: this.getEstadoLabel(cuenta.estado)
      },
      pagos
    };
  }

  /**
   * Descarga PDF de reporte general
   */
  descargarPdfGeneral(reporte: ReporteGeneralCxc): void {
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
    const fechaStr = this.formatDate(reporte.fechaEmision);
    doc.text(`Fecha de emisión: ${fechaStr}`, 14, 56);

    // Filtros aplicados
    let filtrosText = 'Filtros: ';
    if (reporte.filtros.estado) {
      filtrosText += `Estado: ${reporte.filtros.estado === 'todas' ? 'Todas' : reporte.filtros.estado}`;
    }
    if (reporte.filtros.fechaDesde || reporte.filtros.fechaHasta) {
      const desde = reporte.filtros.fechaDesde ? this.formatDate(reporte.filtros.fechaDesde) : 'Inicio';
      const hasta = reporte.filtros.fechaHasta ? this.formatDate(reporte.filtros.fechaHasta) : 'Fin';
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
    doc.text(`Monto Total: ${this.formatCurrency(res.montoTotal)}`, 14, summaryY + 6);
    doc.text(`Pendiente: ${this.formatCurrency(res.pendiente)}`, 14, summaryY + 12);
    doc.text(`Parcial: ${this.formatCurrency(res.parcial)}`, 100, summaryY);
    doc.text(`Vencidas: ${this.formatCurrency(res.vencida)}`, 100, summaryY + 6);
    doc.text(`Pagadas: ${this.formatCurrency(res.pagada)}`, 100, summaryY + 12);

    // Tabla de cuentas
    const tableData: string[][] = reporte.cuentas.map((c: ReporteCuentaItem) => [
      c.numero.toString(),
      c.cliente,
      c.orden,
      this.formatDate(c.vencimiento),
      c.estado,
      this.formatCurrency(c.saldo)
    ]);

    autoTable(doc, {
      startY: 100,
      head: [['#', 'Cliente', 'Orden', 'Vencimiento', 'Estado', 'Saldo']],
      body: tableData,
      theme: 'striped',
      headStyles: { fillColor: [79, 70, 229] },
      foot: [['', '', '', '', 'Total:', this.formatCurrency(res.montoTotal)]],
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
    doc.save(`reporte-cxc-${this.formatDateFile(reporte.fechaEmision)}.pdf`);
  }

  /**
   * Descarga PDF de reporte detallado
   */
  descargarPdfDetalle(reporte: ReporteDetalleCxc): void {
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
    doc.text(`Fecha de emisión: ${this.formatDate(reporte.fechaEmision)}`, 14, y);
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
    doc.text(`Fecha orden: ${this.formatDate(reporte.orden.fecha)}`, 14, y);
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
    doc.text(`Monto Original: ${this.formatCurrency(det.montoOriginal)}`, 14, y);
    y += 6;
    doc.text(`(-) Pagos realizados: ${this.formatCurrency(det.montoPagado)}`, 14, y);
    y += 8;
    
    doc.setFont('helvetica', 'bold');
    doc.text(`SALDO PENDIENTE: ${this.formatCurrency(det.saldo)}`, 14, y);
    y += 10;
    
    doc.setFont('helvetica', 'normal');
    doc.text(`Fecha de vencimiento: ${this.formatDate(det.fechaVencimiento)}`, 14, y);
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
        this.formatDate(p.fecha),
        p.metodo,
        this.formatCurrency(p.monto)
      ]);

      autoTable(doc, {
        startY: y,
        head: [['#', 'Fecha', 'Método', 'Monto']],
        body: pagosData,
        theme: 'striped',
        headStyles: { fillColor: [79, 70, 229] },
        foot: [['', '', 'TOTAL:', this.formatCurrency(det.montoPagado)]],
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
  }

  // Helpers
  private formatDate(date: Date | string): string {
    return new Intl.DateTimeFormat('es-EC', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).format(new Date(date));
  }

  private formatDateFile(date: Date | string): string {
    return new Intl.DateTimeFormat('es-EC', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).format(new Date(date)).replace(/\//g, '-');
  }

  private formatCurrency(value: number): string {
    return new Intl.NumberFormat('es-EC', {
      style: 'currency',
      currency: 'USD'
    }).format(value);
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
