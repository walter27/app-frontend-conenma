import { Injectable } from '@angular/core';
import { OrdenService } from './orden.service';
import { ProductoService } from './producto.service';
import { ClienteService } from './cliente.service';
import { CuentaCobrarService } from './cuenta-cobrar.service';
import { Orden } from '../models';

export interface DashboardKPIs {
  ventasDia: number;
  ventasMes: number;
  cxcTotal: number;
  cxcVencidas: number;
  totalProductos: number;
  totalClientes: number;
  totalOrdenes: number;
  stockBajo: number;
}

export interface VentasDia {
  fecha: Date;
  total: number;
}

@Injectable({
  providedIn: 'root'
})
export class DashboardService {

  constructor(
    private ordenService: OrdenService,
    private productoService: ProductoService,
    private clienteService: ClienteService,
    private cuentaCobrarService: CuentaCobrarService
  ) {}

  /**
   * Obtiene todos los KPIs del dashboard
   */
  getKPIs(): DashboardKPIs {
    // Actualizar estados de cuentas vencidas
    this.cuentaCobrarService.actualizarEstadosVencidos();

    // FORZAR recarga de servicios
    this.ordenService.invalidateCache();
    this.cuentaCobrarService.invalidateCache();

    // Ventas del día = órdenes pagadas del día + pagos de cuentas del día
    const ventasOrdenesDia = this.ordenService.getVentasDelDia();
    const pagosCuentasDia = this.getPagosDelDia();
    
    // Ventas del mes = órdenes pagadas del mes + pagos de cuentas del mes
    const ventasOrdenesMes = this.ordenService.getVentasDelMes();
    const pagosCuentasMes = this.getPagosDelMes();

    return {
      // Total = órdenes pagadas + pagos de cuentas (abonos)
      ventasDia: ventasOrdenesDia + pagosCuentasDia,
      ventasMes: ventasOrdenesMes + pagosCuentasMes,
      cxcTotal: this.cuentaCobrarService.getTotalPendiente(),
      cxcVencidas: this.cuentaCobrarService.getTotalVencido(),
      totalProductos: this.productoService.getAll().filter(p => p.activo).length,
      totalClientes: this.clienteService.getAll().filter(c => c.activo).length,
      totalOrdenes: this.ordenService.getAll().length,
      stockBajo: this.productoService.getLowStock().length
    };
  }

  /**
   * Obtiene pagos de cuentas del día actual (solo de cuentas cuya orden NO está pagada)
   */
  private getPagosDelDia(): number {
    const cuentas = this.cuentaCobrarService.getAll();
    const ordenes = this.ordenService.getAll();
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const manana = new Date(hoy);
    manana.setDate(manana.getDate() + 1);

    let total = 0;
    cuentas.forEach((cuenta: any) => {
      // Solo contar pagos si la orden NO está pagada
      const orden = ordenes.find((o: any) => o.id === cuenta.ordenId);
      if (orden && orden.estado === 'pagada') {
        return; // Skip - ya se contó en la orden
      }
      
      cuenta.pagos.forEach((pago: any) => {
        const fechaPago = new Date(pago.fecha);
        if (fechaPago >= hoy && fechaPago < manana) {
          total += pago.monto;
        }
      });
    });
    return total;
  }

  /**
   * Obtiene pagos de cuentas del mes actual (solo de cuentas cuya orden NO está pagada)
   */
  private getPagosDelMes(): number {
    const cuentas = this.cuentaCobrarService.getAll();
    const ordenes = this.ordenService.getAll();
    const hoy = new Date();
    const inicioMes = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
    const finMes = new Date(hoy.getFullYear(), hoy.getMonth() + 1, 1);

    let total = 0;
    cuentas.forEach((cuenta: any) => {
      // Solo contar pagos si la orden NO está pagada
      const orden = ordenes.find((o: any) => o.id === cuenta.ordenId);
      if (orden && orden.estado === 'pagada') {
        return; // Skip - ya se contó en la orden
      }
      
      cuenta.pagos.forEach((pago: any) => {
        const fechaPago = new Date(pago.fecha);
        if (fechaPago >= inicioMes && fechaPago < finMes) {
          total += pago.monto;
        }
      });
    });
    return total;
  }

  /**
   * Obtiene ventas de los últimos 7 días (órdenes + pagos de cuentas)
   */
  getVentasUltimosDias(): VentasDia[] {
    // Forzar recarga
    this.ordenService.invalidateCache();
    this.cuentaCobrarService.invalidateCache();
    
    const ventasOrdenes = this.ordenService.getVentasUltimosDias(7);
    const cuentas = this.cuentaCobrarService.getAll();
    const ordenes = this.ordenService.getAll();
    
    const resultado: VentasDia[] = [];
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);

    for (let i = 0; i < ventasOrdenes.length; i++) {
      const fecha = new Date(ventasOrdenes[i].fecha);
      const inicioDia = new Date(fecha);
      const finDia = new Date(fecha);
      finDia.setDate(finDia.getDate() + 1);

      // Pagos de cuentas del día (solo de cuentas cuya orden NO está pagada)
      let totalPagos = 0;
      cuentas.forEach((cuenta: any) => {
        // Solo contar pagos si la orden NO está pagada
        const orden = ordenes.find((o: any) => o.id === cuenta.ordenId);
        if (orden && orden.estado === 'pagada') {
          return; // Skip - ya se contó en la orden
        }
        
        cuenta.pagos.forEach((pago: any) => {
          const fechaPago = new Date(pago.fecha);
          if (fechaPago >= inicioDia && fechaPago < finDia) {
            totalPagos += pago.monto;
          }
        });
      });

      // Total = órdenes pagadas + pagos de cuentas (abonos)
      resultado.push({
        fecha: ventasOrdenes[i].fecha,
        total: ventasOrdenes[i].total + totalPagos
      });
    }

    return resultado;
  }

  /**
   * Obtiene las órdenes más recientes
   */
  getOrdenesRecientes(limit: number = 5): Orden[] {
    return this.ordenService.getRecientes(limit);
  }

  /**
   * Obtiene cuentas por cobrar próximas a vencer
   */
  getCuentasProximasVencer() {
    return this.cuentaCobrarService.getProximasAVencer(7);
  }
}
