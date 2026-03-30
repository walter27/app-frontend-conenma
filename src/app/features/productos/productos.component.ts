import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductoService } from '../../core/services';
import { Producto } from '../../core/models';

@Component({
  selector: 'app-productos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './productos.component.html'
})
export class ProductosComponent implements OnInit, OnDestroy {
  productos: Producto[] = [];
  productosFiltrados: Producto[] = [];
  searchTerm: string = '';
  showModal: boolean = false;
  modalAnimation: 'enter' | 'leave' | null = null;
  editingProducto: Producto | null = null;
  
  nuevoProducto = {
    nombre: '',
    descripcion: '',
    precio: 0,
    stock: 0,
    categoria: '',
    activo: true
  };

  isOpening: boolean = false;
  isClosing: boolean = false;
  errorMessage: string = '';
  private closeTimeoutId: ReturnType<typeof setTimeout> | null = null;

  constructor(private productoService: ProductoService) {}

  ngOnInit(): void {
    this.cargarProductos();
  }

  cargarProductos(): void {
    this.productos = this.productoService.getAll().filter(p => p.activo);
    this.productosFiltrados = this.productos;
  }

  buscar(): void {
    if (!this.searchTerm.trim()) {
      this.productosFiltrados = this.productos;
    } else {
      this.productosFiltrados = this.productoService.search(this.searchTerm);
    }
  }

  abrirModal(producto?: Producto): void {
    if (this.isOpening || this.showModal) return;
    this.isOpening = true;
    this.errorMessage = '';
    
    if (producto) {
      this.editingProducto = producto;
      this.nuevoProducto = {
        nombre: producto.nombre,
        descripcion: producto.descripcion,
        precio: producto.precio,
        stock: producto.stock,
        categoria: producto.categoria,
        activo: producto.activo
      };
    } else {
      this.editingProducto = null;
      this.nuevoProducto = {
        nombre: '',
        descripcion: '',
        precio: 0,
        stock: 0,
        categoria: '',
        activo: true
      };
    }
    this.showModal = true;
    this.modalAnimation = 'enter';
    this.isOpening = false;
  }

  cerrarModal(): void {
    if (this.isClosing) return;
    this.isClosing = true;
    this.modalAnimation = 'leave';
    this.closeTimeoutId = setTimeout(() => {
      this.showModal = false;
      this.modalAnimation = null;
      this.editingProducto = null;
      this.isClosing = false;
      this.closeTimeoutId = null;
    }, 300);
  }

  guardar(): void {
    if (this.isClosing) return;
    
    if (this.editingProducto) {
      const result = this.productoService.update(this.editingProducto.id, this.nuevoProducto);
      if (!result) {
        this.errorMessage = 'Error al actualizar el producto';
        console.error('Failed to update producto:', this.editingProducto.id);
        return;
      }
    } else {
      const result = this.productoService.create(this.nuevoProducto);
      if (!result) {
        this.errorMessage = 'Error al crear el producto';
        console.error('Failed to create producto');
        return;
      }
    }
    this.cargarProductos();
    this.cerrarModal();
  }

  ngOnDestroy(): void {
    if (this.closeTimeoutId) {
      clearTimeout(this.closeTimeoutId);
    }
  }

  eliminar(producto: Producto): void {
    if (confirm(`¿Estás seguro de eliminar "${producto.nombre}"?`)) {
      this.productoService.delete(producto.id);
      this.cargarProductos();
    }
  }

  formatCurrency(value: number): string {
    return new Intl.NumberFormat('es-EC', {
      style: 'currency',
      currency: 'USD'
    }).format(value);
  }

  getStockClass(stock: number): string {
    if (stock === 0) return 'text-red-600';
    if (stock <= 10) return 'text-amber-600';
    return 'text-green-600';
  }
}
