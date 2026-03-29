import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { ReportesService } from '../../core/services';
import { ReporteFiltros, ReporteGeneralCxc } from '../../core/models';

@Component({
  selector: 'app-reportes',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './reportes.component.html'
})
export class ReportesComponent implements OnInit {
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

  constructor(
    private reportesService: ReportesService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Inicializar si es necesario
  }

  /**
   * Genera el reporte general con los filtros actuales
   */
  generarReporte(): void {
    this.generando = true;
    this.mostrandoReporte = true;

    try {
      this.reporteGenerado = this.reportesService.generarReporteGeneralCxc(this.filtros);
    } catch (error) {
      console.error('Error al generar reporte:', error);
      alert('Error al generar el reporte');
    } finally {
      this.generando = false;
    }
  }

  /**
   * Descarga el PDF del reporte generado
   */
  descargarPdf(): void {
    if (!this.reporteGenerado) return;
    this.reportesService.descargarPdfGeneral(this.reporteGenerado);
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
  formatDate(date: Date | string): string {
    return new Intl.DateTimeFormat('es-EC', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).format(new Date(date));
  }

  /**
   * Formatea currency
   */
  formatCurrency(value: number): string {
    return new Intl.NumberFormat('es-EC', {
      style: 'currency',
      currency: 'USD'
    }).format(value);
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
