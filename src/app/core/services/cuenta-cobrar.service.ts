import { Injectable, Inject, Optional, forwardRef } from '@angular/core';
import { StorageService } from './storage.service';
import { CuentaPorCobrar, CuentaCobrarEstado, Pago } from '../models';

const CUENTAS_KEY = 'cuentas_cobrar';

@Injectable({
  providedIn: 'root'
})
export class CuentaCobrarService {
  private cuentasCache: CuentaPorCobrar[] | null = null;

  constructor(private storage: StorageService) {}

  /**
   * Invalida el cache para forzar recarga
   */
  invalidateCache(): void {
    this.cuentasCache = null;
  }

  /**
   * Obtiene todas las cuentas por cobrar
   */
  getAll(): CuentaPorCobrar[] {
    if (this.cuentasCache) {
      return this.cuentasCache;
    }
    const cuentas = this.storage.get<CuentaPorCobrar[]>(CUENTAS_KEY);
    if (cuentas) {
      this.cuentasCache = cuentas.map(c => ({
        ...c,
        fechaVencimiento: new Date(c.fechaVencimiento),
        createdAt: new Date(c.createdAt),
        updatedAt: new Date(c.updatedAt),
        pagos: c.pagos.map(p => ({ ...p, fecha: new Date(p.fecha) }))
      }));
    }
    return this.cuentasCache || [];
  }

  /**
   * Obtiene una cuenta por ID
   */
  getById(id: string): CuentaPorCobrar | null {
    const cuentas = this.getAll();
    return cuentas.find(c => c.id === id) || null;
  }

  /**
   * Crea una nueva cuenta por cobrar (asociada a una orden)
   */
  create(data: {
    ordenId: string;
    clienteId: string;
    montoOriginal: number;
    fechaVencimiento: Date;
  }): CuentaPorCobrar {
    const cuentas = this.getAll();
    const newCuenta: CuentaPorCobrar = {
      id: this.generateId(),
      ordenId: data.ordenId,
      clienteId: data.clienteId,
      montoOriginal: data.montoOriginal,
      montoPagado: 0,
      saldo: data.montoOriginal,
      estado: 'pendiente',
      fechaVencimiento: data.fechaVencimiento,
      pagos: [],
      createdAt: new Date(),
      updatedAt: new Date()
    };
    cuentas.push(newCuenta);
    this.save(cuentas);
    return newCuenta;
  }

  /**
   * Registra un pago en una cuenta
   */
  registrarPago(cuentaId: string, pago: Omit<Pago, 'id'>): { success: boolean; cuenta?: CuentaPorCobrar; error?: string } {
    const cuentas = this.getAll();
    const index = cuentas.findIndex(c => c.id === cuentaId);
    if (index === -1) return { success: false, error: 'Cuenta no encontrada' };

    const cuenta = cuentas[index];
    const nuevoPago: Pago = {
      ...pago,
      id: this.generateId()
    };

    // Agregar el pago
    cuenta.pagos.push(nuevoPago);
    cuenta.montoPagado += pago.monto;
    
    // Actualizar saldo y estado
    cuenta.saldo = cuenta.montoOriginal - cuenta.montoPagado;
    cuenta.estado = this.calcularEstado(cuenta.saldo, cuenta.fechaVencimiento);
    cuenta.updatedAt = new Date();

    this.save(cuentas);
    return { success: true, cuenta };
  }

  /**
   * Actualiza una cuenta
   */
  update(id: string, data: Partial<CuentaPorCobrar>): CuentaPorCobrar | null {
    const cuentas = this.getAll();
    const index = cuentas.findIndex(c => c.id === id);
    if (index === -1) return null;

    cuentas[index] = {
      ...cuentas[index],
      ...data,
      updatedAt: new Date()
    };
    this.save(cuentas);
    return cuentas[index];
  }

  /**
   * Elimina una cuenta
   */
  delete(id: string): boolean {
    const cuentas = this.getAll();
    const index = cuentas.findIndex(c => c.id === id);
    if (index === -1) return false;

    cuentas.splice(index, 1);
    this.save(cuentas);
    return true;
  }

  /**
   * Obtiene cuentas por cliente
   */
  getByCliente(clienteId: string): CuentaPorCobrar[] {
    return this.getAll().filter(c => c.clienteId === clienteId);
  }

  /**
   * Obtiene cuentas por estado
   */
  getByEstado(estado: CuentaCobrarEstado): CuentaPorCobrar[] {
    return this.getAll().filter(c => c.estado === estado);
  }

  /**
   * Obtiene cuentas pendientes
   */
  getPendientes(): CuentaPorCobrar[] {
    return this.getAll().filter(c => c.estado === 'pendiente' || c.estado === 'parcial');
  }

  /**
   * Obtiene cuentas vencidas
   */
  getVencidas(): CuentaPorCobrar[] {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    return this.getAll().filter(c => 
      (c.estado === 'pendiente' || c.estado === 'parcial') &&
      new Date(c.fechaVencimiento) < hoy
    );
  }

  /**
   * Obtiene el total por cobrar
   */
  getTotalPendiente(): number {
    return this.getPendientes().reduce((sum, c) => sum + c.saldo, 0);
  }

  /**
   * Obtiene el total vencido
   */
  getTotalVencido(): number {
    return this.getVencidas().reduce((sum, c) => sum + c.saldo, 0);
  }

  /**
   * Obtiene cuentas próximas a vencer (en los próximos N días)
   */
  getProximasAVencer(dias: number = 7): CuentaPorCobrar[] {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const limite = new Date(hoy);
    limite.setDate(limite.getDate() + dias);

    return this.getPendientes().filter(c => {
      const fechaVenc = new Date(c.fechaVencimiento);
      return fechaVenc >= hoy && fechaVenc <= limite;
    });
  }

  /**
   * Calcula el estado de la cuenta
   */
  private calcularEstado(saldo: number, fechaVencimiento: Date): CuentaCobrarEstado {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    
    if (saldo <= 0) return 'pagada';
    if (new Date(fechaVencimiento) < hoy) return 'vencida';
    if (saldo < this.getById(this.getAll().find(c => c.saldo === saldo)?.id || '')?.montoOriginal!) return 'parcial';
    return 'pendiente';
  }

  /**
   * Actualiza estados vencidos (llamar periódicamente)
   */
  actualizarEstadosVencidos(): void {
    const cuentas = this.getAll();
    let modificado = false;
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);

    cuentas.forEach(cuenta => {
      if ((cuenta.estado === 'pendiente' || cuenta.estado === 'parcial') && 
          new Date(cuenta.fechaVencimiento) < hoy) {
        cuenta.estado = 'vencida';
        cuenta.updatedAt = new Date();
        modificado = true;
      }
    });

    if (modificado) {
      this.save(cuentas);
    }
  }

  /**
   * Guarda las cuentas en storage
   */
  private save(cuentas: CuentaPorCobrar[]): void {
    this.cuentasCache = cuentas;
    this.storage.set(CUENTAS_KEY, cuentas);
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
