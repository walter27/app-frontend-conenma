import { Injectable } from '@angular/core';
import { StorageService } from './storage.service';
import { Cliente } from '../models';
import { isValidRUC } from '../utils/crypto.utils';

const CLIENTES_KEY = 'clientes';

@Injectable({
  providedIn: 'root'
})
export class ClienteService {
  private clientesCache: Cliente[] | null = null;

  constructor(private storage: StorageService) {}

  /**
   * Obtiene todos los clientes
   */
  getAll(): Cliente[] {
    if (this.clientesCache) {
      return this.clientesCache;
    }
    const clientes = this.storage.get<Cliente[]>(CLIENTES_KEY);
    if (clientes) {
      this.clientesCache = clientes.map(c => ({
        ...c,
        createdAt: new Date(c.createdAt),
        updatedAt: new Date(c.updatedAt),
        fechaDeclaracion: new Date(c.fechaDeclaracion)
      }));
    }
    return this.clientesCache || [];
  }

  /**
   * Obtiene un cliente por ID
   */
  getById(id: string): Cliente | null {
    const clientes = this.getAll();
    return clientes.find(c => c.id === id) || null;
  }

  /**
   * Crea un nuevo cliente
   */
  create(cliente: Omit<Cliente, 'id' | 'createdAt' | 'updatedAt'>): { success: boolean; cliente?: Cliente; error?: string } {
    // Validar RUC
    if (!isValidRUC(cliente.numeroIdentificacion)) {
      return { success: false, error: 'RUC inválido. Debe tener 13 dígitos.' };
    }

    // Verificar RUC único
    if (this.rucExists(cliente.numeroIdentificacion)) {
      return { success: false, error: 'Ya existe un cliente con este RUC.' };
    }

    const clientes = this.getAll();
    const newCliente: Cliente = {
      ...cliente,
      id: this.generateId(),
      createdAt: new Date(),
      updatedAt: new Date()
    };
    clientes.push(newCliente);
    this.save(clientes);
    return { success: true, cliente: newCliente };
  }

  /**
   * Actualiza un cliente existente
   */
  update(id: string, data: Partial<Cliente>): { success: boolean; cliente?: Cliente; error?: string } {
    // Si se cambia el RUC, validar que no exista
    if (data.numeroIdentificacion) {
      if (!isValidRUC(data.numeroIdentificacion)) {
        return { success: false, error: 'RUC inválido. Debe tener 13 dígitos.' };
      }
      if (this.rucExists(data.numeroIdentificacion, id)) {
        return { success: false, error: 'Ya existe un cliente con este RUC.' };
      }
    }

    const clientes = this.getAll();
    const index = clientes.findIndex(c => c.id === id);
    if (index === -1) return { success: false, error: 'Cliente no encontrado' };

    clientes[index] = {
      ...clientes[index],
      ...data,
      updatedAt: new Date()
    };
    this.save(clientes);
    return { success: true, cliente: clientes[index] };
  }

  /**
   * Elimina un cliente (soft delete)
   */
  delete(id: string): boolean {
    const clientes = this.getAll();
    const index = clientes.findIndex(c => c.id === id);
    if (index === -1) return false;

    clientes[index].activo = false;
    clientes[index].updatedAt = new Date();
    this.save(clientes);
    return true;
  }

  /**
   * Busca clientes por nombre o RUC
   */
  search(query: string): Cliente[] {
    const clientes = this.getAll();
    const lowerQuery = query.toLowerCase();
    return clientes.filter(c => 
      c.razonSocial.toLowerCase().includes(lowerQuery) ||
      c.numeroIdentificacion.includes(query)
    );
  }

  /**
   * Verifica si un RUC ya existe
   */
  rucExists(ruc: string, excludeId?: string): boolean {
    const clientes = this.getAll();
    return clientes.some(c => 
      c.numeroIdentificacion === ruc && 
      c.id !== excludeId && 
      c.activo
    );
  }

  /**
   * Obtiene clientes activos
   */
  getActivos(): Cliente[] {
    return this.getAll().filter(c => c.activo);
  }

  /**
   * Guarda los clientes en storage
   */
  private save(clientes: Cliente[]): void {
    this.clientesCache = clientes;
    this.storage.set(CLIENTES_KEY, clientes);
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
