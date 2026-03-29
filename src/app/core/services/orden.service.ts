import { Injectable } from '@angular/core';
import { StorageService } from './storage.service';
import { Orden, OrdenItem, OrdenEstado } from '../models';

const ORDENES_KEY = 'ordenes';

@Injectable({
  providedIn: 'root'
})
export class OrdenService {
  private ordenesCache: Orden[] | null = null;

  constructor(private storage: StorageService) {}

  /**
   * Invalida el cache para forzar recarga
   */
  invalidateCache(): void {
    this.ordenesCache = null;
  }

  /**
   * Obtiene todas las órdenes
   */
  getAll(): Orden[] {
    if (this.ordenesCache) {
      return this.ordenesCache;
    }
    const ordenes = this.storage.get<Orden[]>(ORDENES_KEY);
    if (ordenes) {
      this.ordenesCache = ordenes.map(o => ({
        ...o,
        fecha: new Date(o.fecha),
        createdAt: new Date(o.createdAt),
        updatedAt: new Date(o.updatedAt)
      }));
    }
    return this.ordenesCache || [];
  }

  /**
   * Obtiene una orden por ID
   */
  getById(id: string): Orden | null {
    const ordenes = this.getAll();
    return ordenes.find(o => o.id === id) || null;
  }

  /**
   * Crea una nueva orden
   */
  create(data: {
    clienteId: string;
    items: Omit<OrdenItem, 'subtotal'>[];
    descuento?: number;
    estado?: OrdenEstado;
  }): Orden {
    const ordenes = this.getAll();
    
    // Calcular subtotales
    const items: OrdenItem[] = data.items.map(item => ({
      ...item,
      subtotal: item.cantidad * item.precioUnitario
    }));

    // Calcular total
    const subtotal = items.reduce((sum, item) => sum + item.subtotal, 0);
    const descuento = data.descuento || 0;
    const total = subtotal - descuento;

    const newOrden: Orden = {
      id: this.generateId(),
      clienteId: data.clienteId,
      items,
      subtotal,
      descuento,
      total,
      estado: data.estado || 'pendiente',
      fecha: new Date(),
      createdAt: new Date(),
      updatedAt: new Date()
    };

    ordenes.push(newOrden);
    this.save(ordenes);
    return newOrden;
  }

  /**
   * Actualiza una orden existente
   */
  update(id: string, data: Partial<Orden>): Orden | null {
    const ordenes = this.getAll();
    const index = ordenes.findIndex(o => o.id === id);
    if (index === -1) return null;

    // Recalcular totales si hay cambios en items o descuento
    if (data.items || data.descuento !== undefined) {
      const items = data.items || ordenes[index].items;
      const descuento = data.descuento ?? ordenes[index].descuento;
      
      const subtotal = items.reduce((sum, item) => sum + (item.subtotal || item.cantidad * item.precioUnitario), 0);
      const total = subtotal - descuento;

      ordenes[index] = {
        ...ordenes[index],
        ...data,
        items,
        subtotal,
        total,
        updatedAt: new Date()
      };
    } else {
      ordenes[index] = {
        ...ordenes[index],
        ...data,
        updatedAt: new Date()
      };
    }

    this.save(ordenes);
    return ordenes[index];
  }

  /**
   * Elimina una orden
   */
  delete(id: string): boolean {
    const ordenes = this.getAll();
    const index = ordenes.findIndex(o => o.id === id);
    if (index === -1) return false;

    ordenes.splice(index, 1);
    this.save(ordenes);
    return true;
  }

  /**
   * Obtiene órdenes por cliente
   */
  getByCliente(clienteId: string): Orden[] {
    return this.getAll().filter(o => o.clienteId === clienteId);
  }

  /**
   * Obtiene órdenes por estado
   */
  getByEstado(estado: OrdenEstado): Orden[] {
    return this.getAll().filter(o => o.estado === estado);
  }

  /**
   * Obtiene las órdenes recientes (últimas N)
   */
  getRecientes(limit: number = 5): Orden[] {
    const ordenes = this.getAll();
    return ordenes
      .sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime())
      .slice(0, limit);
  }

  /**
   * Obtiene ventas de un día específico (solo de órdenes pagadas)
   */
  getVentasDelDia(fecha: Date = new Date()): number {
    const ordenes = this.getAll();
    const inicioDia = new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate());
    const finDia = new Date(inicioDia);
    finDia.setDate(finDia.getDate() + 1);

    return ordenes
      .filter(o => 
        o.estado === 'pagada' &&
        new Date(o.fecha) >= inicioDia &&
        new Date(o.fecha) < finDia
      )
      .reduce((sum, o) => sum + o.total, 0);
  }

  /**
   * Obtiene pagos de cuentas por cobrar de un día específico
   */
  getPagosDelDia(cuentaCobrarService: any, fecha: Date = new Date()): number {
    const cuentas = cuentaCobrarService.getAll();
    const inicioDia = new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate());
    const finDia = new Date(inicioDia);
    finDia.setDate(finDia.getDate() + 1);

    let totalPagos = 0;
    cuentas.forEach((cuenta: any) => {
      cuenta.pagos.forEach((pago: any) => {
        const fechaPago = new Date(pago.fecha);
        if (fechaPago >= inicioDia && fechaPago < finDia) {
          totalPagos += pago.monto;
        }
      });
    });
    return totalPagos;
  }

  /**
   * Obtiene ventas del mes actual (solo de órdenes pagadas)
   */
  getVentasDelMes(fecha: Date = new Date()): number {
    const ordenes = this.getAll();
    const inicioMes = new Date(fecha.getFullYear(), fecha.getMonth(), 1);
    const finMes = new Date(fecha.getFullYear(), fecha.getMonth() + 1, 1);

    return ordenes
      .filter(o => 
        o.estado === 'pagada' &&
        new Date(o.fecha) >= inicioMes &&
        new Date(o.fecha) < finMes
      )
      .reduce((sum, o) => sum + o.total, 0);
  }

  /**
   * Obtiene pagos de cuentas por cobrar del mes actual
   */
  getPagosDelMes(cuentaCobrarService: any, fecha: Date = new Date()): number {
    const cuentas = cuentaCobrarService.getAll();
    const inicioMes = new Date(fecha.getFullYear(), fecha.getMonth(), 1);
    const finMes = new Date(fecha.getFullYear(), fecha.getMonth() + 1, 1);

    let totalPagos = 0;
    cuentas.forEach((cuenta: any) => {
      cuenta.pagos.forEach((pago: any) => {
        const fechaPago = new Date(pago.fecha);
        if (fechaPago >= inicioMes && fechaPago < finMes) {
          totalPagos += pago.monto;
        }
      });
    });
    return totalPagos;
  }

  /**
   * Obtiene ventas de los últimos N días (solo órdenes pagadas)
   */
  getVentasUltimosDias(dias: number = 7): { fecha: Date; total: number }[] {
    const ordenes = this.getAll();
    const resultado: { fecha: Date; total: number }[] = [];
    
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);

    for (let i = dias - 1; i >= 0; i--) {
      const fecha = new Date(hoy);
      fecha.setDate(fecha.getDate() - i);
      const inicioDia = new Date(fecha);
      const finDia = new Date(fecha);
      finDia.setDate(finDia.getDate() + 1);

      // Ventas de órdenes pagadas
      const total = ordenes
        .filter(o => 
          o.estado === 'pagada' &&
          new Date(o.fecha) >= inicioDia &&
          new Date(o.fecha) < finDia
        )
        .reduce((sum, o) => sum + o.total, 0);

      resultado.push({ fecha, total });
    }

    return resultado;
  }

  /**
   * Guarda las órdenes en storage
   */
  private save(ordenes: Orden[]): void {
    this.ordenesCache = ordenes;
    this.storage.set(ORDENES_KEY, ordenes);
  }

  /**
   * Genera un ID único
   */
  private generateId(): string {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0;
      const v = c === 'x' ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  }
}
