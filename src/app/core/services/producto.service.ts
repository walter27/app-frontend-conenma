import { Injectable } from '@angular/core';
import { StorageService } from './storage.service';
import { Producto } from '../models';

const PRODUCTOS_KEY = 'productos';

@Injectable({
  providedIn: 'root'
})
export class ProductoService {
  private productosCache: Producto[] | null = null;

  constructor(private storage: StorageService) {}

  /**
   * Obtiene todos los productos
   */
  getAll(): Producto[] {
    if (this.productosCache) {
      return this.productosCache;
    }
    const productos = this.storage.get<Producto[]>(PRODUCTOS_KEY);
    if (productos) {
      this.productosCache = productos.map(p => ({
        ...p,
        createdAt: new Date(p.createdAt),
        updatedAt: new Date(p.updatedAt)
      }));
    }
    return this.productosCache || [];
  }

  /**
   * Obtiene un producto por ID
   */
  getById(id: string): Producto | null {
    const productos = this.getAll();
    return productos.find(p => p.id === id) || null;
  }

  /**
   * Crea un nuevo producto
   */
  create(producto: Omit<Producto, 'id' | 'createdAt' | 'updatedAt'>): Producto {
    const productos = this.getAll();
    const newProducto: Producto = {
      ...producto,
      id: this.generateId(),
      createdAt: new Date(),
      updatedAt: new Date()
    };
    productos.push(newProducto);
    this.save(productos);
    return newProducto;
  }

  /**
   * Actualiza un producto existente
   */
  update(id: string, data: Partial<Producto>): Producto | null {
    const productos = this.getAll();
    const index = productos.findIndex(p => p.id === id);
    if (index === -1) return null;

    productos[index] = {
      ...productos[index],
      ...data,
      updatedAt: new Date()
    };
    this.save(productos);
    return productos[index];
  }

  /**
   * Elimina un producto (soft delete)
   */
  delete(id: string): boolean {
    const productos = this.getAll();
    const index = productos.findIndex(p => p.id === id);
    if (index === -1) return false;

    productos[index].activo = false;
    productos[index].updatedAt = new Date();
    this.save(productos);
    return true;
  }

  /**
   * Busca productos por nombre
   */
  search(query: string): Producto[] {
    const productos = this.getAll();
    const lowerQuery = query.toLowerCase();
    return productos.filter(p => 
      p.nombre.toLowerCase().includes(lowerQuery) ||
      p.descripcion.toLowerCase().includes(lowerQuery)
    );
  }

  /**
   * Filtra productos por categoría
   */
  filterByCategory(categoria: string): Producto[] {
    const productos = this.getAll();
    return productos.filter(p => p.categoria === categoria);
  }

  /**
   * Obtiene productos con stock bajo
   */
  getLowStock(threshold: number = 10): Producto[] {
    const productos = this.getAll();
    return productos.filter(p => p.stock <= threshold && p.activo);
  }

  /**
   * Obtiene todas las categorías únicas
   */
  getCategorias(): string[] {
    const productos = this.getAll();
    const categorias = new Set(productos.map(p => p.categoria));
    return Array.from(categorias);
  }

  /**
   * Guarda los productos en storage
   */
  private save(productos: Producto[]): void {
    this.productosCache = productos;
    this.storage.set(PRODUCTOS_KEY, productos);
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
