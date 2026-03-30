import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { OrdenService, ProductoService, ClienteService, CuentaCobrarService } from '../../core/services';
import { Orden, OrdenItem, Cliente, Producto, OrdenEstado } from '../../core/models';
import { CustomSelectComponent } from '../../shared/components/custom-select.component';

@Component({
  selector: 'app-ordenes',
  standalone: true,
  imports: [CommonModule, FormsModule, CustomSelectComponent],
  templateUrl: './ordenes.component.html'
})
export class OrdenesComponent implements OnInit, OnDestroy {
  ordenes: Orden[] = [];
  ordenesFiltradas: Orden[] = [];
  clientes: Cliente[] = [];
  productos: Producto[] = [];
  showModal: boolean = false;
  modalAnimation: 'enter' | 'leave' | null = null;
  editingOrden: Orden | null = null;
  searchTerm: string = '';
  
  nuevaOrden = {
    clienteId: '',
    items: [] as { productoId: string; cantidad: number }[],
    descuento: 0,
    estado: 'pendiente' as OrdenEstado,
    crearCuentaCobrar: false,
    fechaVencimiento: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  };

  isOpening: boolean = false;
  isClosing: boolean = false;
  errorMessage: string = '';
  private closeTimeoutId: ReturnType<typeof setTimeout> | null = null;

  constructor(
    private ordenService: OrdenService,
    private productoService: ProductoService,
    private clienteService: ClienteService,
    private cuentaCobrarService: CuentaCobrarService
  ) {}

  ngOnInit(): void {
    this.cargarDatos();
  }

  cargarDatos(): void {
    this.ordenes = this.ordenService.getAll();
    this.ordenesFiltradas = this.ordenes;
    this.clientes = this.clienteService.getActivos();
    this.productos = this.productoService.getAll().filter(p => p.activo);
  }

  buscar(): void {
    if (!this.searchTerm.trim()) {
      this.ordenesFiltradas = this.ordenes;
    } else {
      const term = this.searchTerm.toLowerCase();
      this.ordenesFiltradas = this.ordenes.filter(o => {
        const cliente = this.clientes.find(c => c.id === o.clienteId);
        const clienteNombre = cliente?.razonSocial?.toLowerCase() || '';
        const clienteRUC = cliente?.numeroIdentificacion?.toLowerCase() || '';
        const fecha = this.formatDate(o.fecha).toLowerCase();
        const total = this.formatCurrency(o.total).toLowerCase();
        
        return (
          o.id.toLowerCase().includes(term) ||
          clienteNombre.includes(term) ||
          clienteRUC.includes(term) ||
          o.estado.toLowerCase().includes(term) ||
          fecha.includes(term) ||
          total.includes(term)
        );
      });
    }
  }

  getClienteNombre(clienteId: string): string {
    const cliente = this.clientes.find(c => c.id === clienteId);
    return cliente?.razonSocial || 'Desconocido';
  }

  getProductoNombre(productoId: string): string {
    const producto = this.productos.find(p => p.id === productoId);
    return producto?.nombre || 'Desconocido';
  }

  getProductoPrecio(productoId: string): number {
    const producto = this.productos.find(p => p.id === productoId);
    return producto?.precio || 0;
  }

  getClienteOptions() {
    return this.clientes.map(c => ({
      value: c.id,
      label: `${c.razonSocial} - ${c.numeroIdentificacion}`
    }));
  }

  getProductoOptions() {
    return this.productos.map(p => ({
      value: p.id,
      label: `${p.nombre} - ${this.formatCurrency(p.precio)} (Stock: ${p.stock})`
    }));
  }

  getTotalItems(): number {
    return this.nuevaOrden.items.reduce((sum, item) => {
      return sum + (item.cantidad * this.getProductoPrecio(item.productoId));
    }, 0);
  }

  agregarProducto(productoId: string): void {
    if (!productoId) return;
    
    const existing = this.nuevaOrden.items.find(i => i.productoId === productoId);
    if (existing) {
      existing.cantidad++;
    } else {
      this.nuevaOrden.items.push({ productoId, cantidad: 1 });
    }
  }

  removerProducto(productoId: string): void {
    this.nuevaOrden.items = this.nuevaOrden.items.filter(i => i.productoId !== productoId);
  }

  abrirModal(orden?: Orden): void {
    if (this.isOpening || this.showModal) return;
    this.isOpening = true;
    this.errorMessage = '';
    
    if (orden) {
      this.editingOrden = orden;
      this.nuevaOrden = {
        clienteId: orden.clienteId,
        items: orden.items.map(i => ({ productoId: i.productoId, cantidad: i.cantidad })),
        descuento: orden.descuento,
        estado: orden.estado,
        crearCuentaCobrar: false,
        fechaVencimiento: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
      };
    } else {
      this.editingOrden = null;
      this.nuevaOrden = {
        clienteId: '',
        items: [],
        descuento: 0,
        estado: 'pendiente',
        crearCuentaCobrar: false,
        fechaVencimiento: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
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
      this.editingOrden = null;
      this.isClosing = false;
      this.closeTimeoutId = null;
    }, 300);
  }

  guardar(): void {
    if (this.isClosing) return;
    
    if (!this.nuevaOrden.clienteId || this.nuevaOrden.clienteId.trim() === '') {
      this.errorMessage = 'Debe seleccionar un cliente';
      console.error('Validation error:', this.errorMessage);
      return;
    }
    
    if (this.nuevaOrden.items.length === 0) {
      this.errorMessage = 'Debe agregar al menos un producto';
      console.error('Validation error:', this.errorMessage);
      return;
    }

    const items: Omit<OrdenItem, 'subtotal'>[] = this.nuevaOrden.items.map(item => ({
      productoId: item.productoId,
      nombre: this.getProductoNombre(item.productoId),
      cantidad: item.cantidad,
      precioUnitario: this.getProductoPrecio(item.productoId)
    }));

    const total = this.getTotalItems() - this.nuevaOrden.descuento;

    if (this.editingOrden) {
      const result = this.ordenService.update(this.editingOrden.id, {
        clienteId: this.nuevaOrden.clienteId,
        items: items.map(i => ({ ...i, subtotal: i.cantidad * i.precioUnitario })),
        descuento: this.nuevaOrden.descuento,
        estado: this.nuevaOrden.estado
      });
      if (!result) {
        alert('Error al actualizar la orden');
        return;
      }
    } else {
      // Verificar stock disponible antes de crear
      for (const item of this.nuevaOrden.items) {
        const producto = this.productos.find(p => p.id === item.productoId);
        if (producto && producto.stock < item.cantidad) {
          alert(`Stock insuficiente para ${producto.nombre}. Disponible: ${producto.stock}, Solicitado: ${item.cantidad}`);
          return;
        }
      }

      const orden = this.ordenService.create({
        clienteId: this.nuevaOrden.clienteId,
        items,
        descuento: this.nuevaOrden.descuento,
        estado: this.nuevaOrden.estado
      });

      if (!orden) {
        alert('Error al crear la orden');
        return;
      }

      // Crear cuenta por cobrar si es a crédito
      if (this.nuevaOrden.crearCuentaCobrar && this.nuevaOrden.estado === 'pendiente') {
        this.cuentaCobrarService.create({
          ordenId: orden.id,
          clienteId: this.nuevaOrden.clienteId,
          montoOriginal: orden.total,
          fechaVencimiento: new Date(this.nuevaOrden.fechaVencimiento)
        });
      }

      // Actualizar stock
      this.nuevaOrden.items.forEach(item => {
        const producto = this.productos.find(p => p.id === item.productoId);
        if (producto) {
          this.productoService.update(producto.id, {
            stock: producto.stock - item.cantidad
          });
        }
      });
    }

    this.cargarDatos();
    this.cerrarModal();
  }

  ngOnDestroy(): void {
    if (this.closeTimeoutId) {
      clearTimeout(this.closeTimeoutId);
    }
  }

  eliminar(orden: Orden): void {
    if (confirm(`¿Estás seguro de eliminar esta orden?`)) {
      this.ordenService.delete(orden.id);
      this.cargarDatos();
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
      'pagada': 'bg-green-100 text-green-800',
      'cancelada': 'bg-red-100 text-red-800'
    };
    return classes[estado] || 'bg-gray-100 text-gray-800';
  }
}
