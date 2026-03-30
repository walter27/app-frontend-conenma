import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { ReportesService } from '../../core/services';
import { ReporteFiltros, ReporteGeneralCxc } from '../../core/models';
import { formatCurrency } from '../../core/utils/format.utils';

@Component({
  selector: 'app-reportes',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './reportes.component.html'
})
export class ReportesComponent {
  // Expose imported functions to template
  formatCurrency = formatCurrency;

  // Filtros
  filtros: ReporteFiltros = {
    estado: 'todas',
    fechaDesde: undefined,
    fechaHasta: undefined
  };

  // Datos del reporte
  reporteGenerado: ReporteGeneralCxc | null = null;
  mostrandoReporte = false;

  // Estados
  generando = false;
  error: string | null = null;

  constructor(
    private reportesService: ReportesService,
    private router: Router
  ) {}

  /**
   * Genera el reporte general con los filtros actuales
   */
  generarReporte(): void {
    this.generando = true;
    this.error = null;

    try {
      this.reporteGenerado = this.reportesService.generarReporteGeneralCxc(this.filtros);
      this.mostrandoReporte = true;
    } catch (error) {
      console.error('Error al generar reporte:', error);
      this.error = 'Error al generar el reporte. Por favor intente nuevamente.';
      this.mostrandoReporte = false;
      this.reporteGenerado = null;
    } finally {
      this.generando = false;
    }
  }

  /**
   * Descarga el PDF del reporte generado
   */
  descargarPdf(): void {
    if (!this.reporteGenerado) return;
    try {
      this.reportesService.descargarPdfGeneral(this.reporteGenerado);
    } catch (error) {
      console.error('Error al descargar PDF:', error);
      this.error = 'Error al descargar el PDF. Por favor intente nuevamente.';
    }
  }

  /**
   * Limpia los filtros
   */
  limpiarFiltros(): void {
    this.filtros = {
      estado: 'todas',
      fechaDesde: undefined,
      fechaHasta: undefined
    };
    this.reporteGenerado = null;
    this.mostrandoReporte = false;
  }

  /**
   * Navega a cuentas por cobrar
   */
  irACuentas(): void {
    this.router.navigate(['/cuentas-cobrar']);
  }

  /**
   * Formatea fecha para display
   */
  formatDate(date: Date | string | null | undefined): string {
    if (!date) return '';
    return new Intl.DateTimeFormat('es-EC', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).format(new Date(date));
  }

  /**
   * Obtiene clase CSS para estado
   */
  getEstadoClass(estado: string): string {
    const classes: Record<string, string> = {
      'pendiente': 'bg-yellow-100 text-yellow-800',
      'parcial': 'bg-blue-100 text-blue-800',
      'pagada': 'bg-green-100 text-green-800',
      'vencida': 'bg-red-100 text-red-800'
    };
    return classes[estado.toLowerCase()] || 'bg-gray-100 text-gray-800';
  }
}
