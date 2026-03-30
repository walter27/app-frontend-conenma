import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, NavigationEnd } from '@angular/router';
import { DashboardService, DashboardKPIs, VentasDia } from '../../core/services';
import { Orden } from '../../core/models';
import { filter, Subscription } from 'rxjs';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './dashboard.component.html'
})
export class DashboardComponent implements OnInit, OnDestroy {
  kpis: DashboardKPIs = {
    ventasDia: 0,
    ventasMes: 0,
    cxcTotal: 0,
    cxcVencidas: 0,
    totalProductos: 0,
    totalClientes: 0,
    totalOrdenes: 0,
    stockBajo: 0
  };
  
  ventasGrafico: VentasDia[] = [];
  ventasGraficoAlturas: number[] = [];
  ordenesRecientes: Orden[] = [];
  private routerSubscription: Subscription | null = null;

  constructor(
    private dashboardService: DashboardService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.cargarDatos();
    
    // Recargar datos cada vez que se navega al dashboard
    this.routerSubscription = this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe(() => {
      this.cargarDatos();
    });
  }

  ngOnDestroy(): void {
    if (this.routerSubscription) {
      this.routerSubscription.unsubscribe();
    }
  }

  cargarDatos(): void {
    this.kpis = this.dashboardService.getKPIs();
    this.ventasGrafico = this.dashboardService.getVentasUltimosDias();
    this.ordenesRecientes = this.dashboardService.getOrdenesRecientes();
    
    // Pre-calculate bar heights for the chart
    const max = this.getMaxVenta();
    this.ventasGraficoAlturas = this.ventasGrafico.map(v => 
      max > 0 ? (v.total / max) * 100 : 0
    );
  }

  formatCurrency(value: number): string {
    return new Intl.NumberFormat('es-EC', {
      style: 'currency',
      currency: 'USD'
    }).format(value);
  }

  formatDate(date: Date | string): string {
    try {
      return new Intl.DateTimeFormat('es-EC', {
        day: 'numeric',
        month: 'short'
      }).format(new Date(date));
    } catch (e) {
      console.error('Error formatting date:', date, e);
      return '?';
    }
  }

  getEstadoClass(estado: string): string {
    const classes: Record<string, string> = {
      'pendiente': 'bg-yellow-100 text-yellow-800',
      'pagada': 'bg-green-100 text-green-800',
      'cancelada': 'bg-red-100 text-red-800'
    };
    return classes[estado] || 'bg-gray-100 text-gray-800';
  }

  getMaxVenta(): number {
    const max = Math.max(...this.ventasGrafico.map(v => v.total), 0);
    return max > 0 ? max : 1; // Default to 1 if no sales (empty state handled by ngIf)
  }
}
