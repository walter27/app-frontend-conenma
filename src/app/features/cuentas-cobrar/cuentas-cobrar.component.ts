import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CuentaCobrarService, ClienteService, OrdenService, DashboardService, ReportesService } from '../../core/services';
import { CuentaPorCobrar, Cliente, PagoMetodo } from '../../core/models';
import { CustomSelectComponent } from '../../shared/components/custom-select.component';

@Component({
  selector: 'app-cuentas-cobrar',
  standalone: true,
  imports: [CommonModule, FormsModule, CustomSelectComponent],
  templateUrl: './cuentas-cobrar.component.html'
})
export class CuentasCobrarComponent implements OnInit, OnDestroy {
  cuentas: CuentaPorCobrar[] = [];
  cuentasFiltradas: CuentaPorCobrar[] = [];
  clientes: Cliente[] = [];
  filtroEstado: string = 'todas';
  showModalPago: boolean = false;
  showModalDetalle: boolean = false;
  modalAnimationDetalle: 'enter' | 'leave' | null = null;
  modalAnimationPago: 'enter' | 'leave' | null = null;
  selectedCuenta: CuentaPorCobrar | null = null;
  
  nuevoPago = {
    monto: 0,
    metodo: 'efectivo' as PagoMetodo,
    observacion: ''
  };

  isOpeningDetalle: boolean = false;
  isOpeningPago: boolean = false;
  isClosingDetalle: boolean = false;
  isClosingPago: boolean = false;
  isGeneratingPdf: boolean = false;
  private closeTimeoutIdDetalle: ReturnType<typeof setTimeout> | null = null;
  private closeTimeoutIdPago: ReturnType<typeof setTimeout> | null = null;

  constructor(
    private cuentaCobrarService: CuentaCobrarService,
    private clienteService: ClienteService,
    private ordenService: OrdenService,
    private dashboardService: DashboardService,
    private reportesService: ReportesService
  ) {}

  ngOnInit(): void {
    // Asegurar que los modales estén cerrados al iniciar
    this.showModalPago = false;
    this.showModalDetalle = false;
    this.selectedCuenta = null;
    this.cargarDatos();
  }

  cargarDatos(): void {
    this.cuentaCobrarService.actualizarEstadosVencidos();
    this.cuentas = this.cuentaCobrarService.getAll();
    this.clientes = this.clienteService.getActivos();
    this.aplicarFiltro();
  }

  aplicarFiltro(): void {
    if (this.filtroEstado === 'todas') {
      this.cuentasFiltradas = this.cuentas;
    } else {
      this.cuentasFiltradas = this.cuentaCobrarService.getByEstado(this.filtroEstado as any);
    }
  }

  getClienteNombre(clienteId: string): string {
    const cliente = this.clientes.find(c => c.id === clienteId);
    return cliente?.razonSocial || 'Desconocido';
  }

  getClienteRUC(clienteId: string): string {
    const cliente = this.clientes.find(c => c.id === clienteId);
    return cliente?.numeroIdentificacion || '';
  }

  abrirDetalle(cuenta: CuentaPorCobrar): void {
    if (this.isOpeningDetalle || this.showModalDetalle) return;
    this.isOpeningDetalle = true;
    
    // Cerrar el otro modal si está abierto (fix shared state bug)
    if (this.showModalPago) {
      this.showModalPago = false;
      this.modalAnimationPago = null;
      if (this.closeTimeoutIdPago) {
        clearTimeout(this.closeTimeoutIdPago);
        this.closeTimeoutIdPago = null;
      }
      // Fix: usar setTimeout para resetear estado después del callback
      // en lugar de setear inmediatamente antes del timeout
      setTimeout(() => {
        this.isClosingPago = false;
        this.nuevoPago = { monto: 0, metodo: 'efectivo', observacion: '' };
      }, 0);
    }
    
    this.selectedCuenta = cuenta;
    this.showModalDetalle = true;
    this.modalAnimationDetalle = 'enter';
    this.isOpeningDetalle = false;
  }

  cerrarDetalle(): void {
    if (this.isClosingDetalle) return;
    this.isClosingDetalle = true;
    this.modalAnimationDetalle = 'leave';
    this.closeTimeoutIdDetalle = setTimeout(() => {
      this.showModalDetalle = false;
      this.modalAnimationDetalle = null;
      this.selectedCuenta = null;
      this.isClosingDetalle = false;
      this.closeTimeoutIdDetalle = null;
    }, 300);
  }

  abrirPago(cuenta: CuentaPorCobrar): void {
    if (this.isOpeningPago || this.showModalPago) return;
    this.isOpeningPago = true;
    
    // Cerrar el otro modal si está abierto (fix shared state bug)
    if (this.showModalDetalle) {
      this.showModalDetalle = false;
      this.modalAnimationDetalle = null;
      if (this.closeTimeoutIdDetalle) {
        clearTimeout(this.closeTimeoutIdDetalle);
        this.closeTimeoutIdDetalle = null;
      }
      // Fix: usar setTimeout para resetear estado después del callback
      setTimeout(() => {
        this.isClosingDetalle = false;
      }, 0);
    }
    
    this.selectedCuenta = cuenta;
    this.nuevoPago = {
      monto: cuenta.saldo,
      metodo: 'efectivo',
      observacion: ''
    };
    this.showModalPago = true;
    this.modalAnimationPago = 'enter';
    this.isOpeningPago = false;
  }

  cerrarPago(): void {
    if (this.isClosingPago) return;
    this.isClosingPago = true;
    this.modalAnimationPago = 'leave';
    this.closeTimeoutIdPago = setTimeout(() => {
      this.showModalPago = false;
      this.modalAnimationPago = null;
      this.selectedCuenta = null;
      this.isClosingPago = false;
      this.closeTimeoutIdPago = null;
    }, 300);
  }

  registrarPago(): void {
    if (this.isClosingPago) return;
    
    if (!this.selectedCuenta || this.nuevoPago.monto <= 0) {
      alert('Monto inválido');
      return;
    }

    if (this.nuevoPago.monto > this.selectedCuenta.saldo) {
      alert('El monto no puede ser mayor al saldo');
      return;
    }

    const saldoRestante = this.selectedCuenta.saldo - this.nuevoPago.monto;
    const cuentaActualizada = this.cuentaCobrarService.registrarPago(this.selectedCuenta.id, {
      monto: this.nuevoPago.monto,
      fecha: new Date(),
      metodo: this.nuevoPago.metodo,
      observacion: this.nuevoPago.observacion
    });

    // Sincronizar con la orden: si está totalmente pagada, actualizar estado
    if (cuentaActualizada.cuenta?.estado === 'pagada' && this.selectedCuenta.ordenId) {
      const orden = this.ordenService.getById(this.selectedCuenta.ordenId);
      if (orden && orden.estado !== 'pagada') {
        this.ordenService.update(this.selectedCuenta.ordenId, { estado: 'pagada' });
        // Invalida cache de órdenes
        this.ordenService.invalidateCache();
      }
    }

    // Invalida cache de cuentas
    this.cuentaCobrarService.invalidateCache();

    this.cargarDatos();
    this.cerrarPago();
  }

  ngOnDestroy(): void {
    if (this.closeTimeoutIdDetalle) {
      clearTimeout(this.closeTimeoutIdDetalle);
    }
    if (this.closeTimeoutIdPago) {
      clearTimeout(this.closeTimeoutIdPago);
    }
  }

  formatCurrency(value: number): string {
    return new Intl.NumberFormat('es-EC', {
      style: 'currency',
      currency: 'USD'
    }).format(value);
  }

  formatDate(date: Date): string {
    return new Intl.DateTimeFormat('es-EC').format(new Date(date));
  }

  getEstadoClass(estado: string): string {
    const classes: Record<string, string> = {
      'pendiente': 'bg-yellow-100 text-yellow-800',
      'parcial': 'bg-blue-100 text-blue-800',
      'pagada': 'bg-green-100 text-green-800',
      'vencida': 'bg-red-100 text-red-800'
    };
    return classes[estado] || 'bg-gray-100 text-gray-800';
  }

  isVencida(fechaVencimiento: Date): boolean {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    return new Date(fechaVencimiento) < hoy;
  }

  getProgreso(cuenta: CuentaPorCobrar | null): number {
    if (!cuenta || cuenta.montoOriginal === 0) return 0;
    return (cuenta.montoPagado / cuenta.montoOriginal) * 100;
  }

  generarPdfCuenta(cuenta: CuentaPorCobrar): void {
    this.isGeneratingPdf = true;
    try {
      const reporte = this.reportesService.generarReporteDetalleCxc(cuenta.id);
      if (reporte) {
        this.reportesService.descargarPdfDetalle(reporte);
      } else {
        console.warn('No se encontró la cuenta:', cuenta.id);
        // Silent fail - no alert
      }
    } catch (error) {
      console.error('Error al generar PDF:', error);
      // Silent fail - no alert blocking UI
    } finally {
      this.isGeneratingPdf = false;
    }
  }
}
