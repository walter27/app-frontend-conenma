import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ClienteService } from '../../core/services';
import { Cliente, TipoPersona, EstadoContribuyente } from '../../core/models';
import { CustomSelectComponent } from '../../shared/components/custom-select.component';

@Component({
  selector: 'app-clientes',
  standalone: true,
  imports: [CommonModule, FormsModule, CustomSelectComponent],
  templateUrl: './clientes.component.html'
})
export class ClientesComponent implements OnInit, OnDestroy {
  clientes: Cliente[] = [];
  clientesFiltrados: Cliente[] = [];
  searchTerm: string = '';
  showModal: boolean = false;
  modalAnimation: 'enter' | 'leave' | null = null;
  editingCliente: Cliente | null = null;
  errorMessage: string = '';
  
  nuevoCliente = {
    tipoPersona: 'natural' as TipoPersona,
    razonSocial: '',
    nombreComercial: '',
    numeroIdentificacion: '',
    telefono: '',
    email: '',
    direccion: '',
    fechaDeclaracion: new Date().toISOString().split('T')[0],
    estadoContribuyente: 'activo' as EstadoContribuyente,
    activo: true
  };

  isOpening: boolean = false;
  isClosing: boolean = false;
  private closeTimeoutId: ReturnType<typeof setTimeout> | null = null;

  constructor(private clienteService: ClienteService) {}

  ngOnInit(): void {
    this.cargarClientes();
  }

  cargarClientes(): void {
    this.clientes = this.clienteService.getAll().filter(c => c.activo);
    this.clientesFiltrados = this.clientes;
  }

  buscar(): void {
    if (!this.searchTerm.trim()) {
      this.clientesFiltrados = this.clientes;
    } else {
      this.clientesFiltrados = this.clienteService.search(this.searchTerm);
    }
  }

  abrirModal(cliente?: Cliente): void {
    if (this.isOpening || this.showModal) return;
    this.isOpening = true;
    
    this.errorMessage = '';
    if (cliente) {
      this.editingCliente = cliente;
      // Safe date parsing with null check
      const fechaDecl = cliente.fechaDeclaracion 
        ? new Date(cliente.fechaDeclaracion).toISOString().split('T')[0]
        : new Date().toISOString().split('T')[0];
      this.nuevoCliente = {
        tipoPersona: cliente.tipoPersona,
        razonSocial: cliente.razonSocial,
        nombreComercial: cliente.nombreComercial || '',
        numeroIdentificacion: cliente.numeroIdentificacion,
        telefono: cliente.telefono,
        email: cliente.email,
        direccion: cliente.direccion,
        fechaDeclaracion: fechaDecl,
        estadoContribuyente: cliente.estadoContribuyente,
        activo: cliente.activo
      };
    } else {
      this.editingCliente = null;
      this.nuevoCliente = {
        tipoPersona: 'natural',
        razonSocial: '',
        nombreComercial: '',
        numeroIdentificacion: '',
        telefono: '',
        email: '',
        direccion: '',
        fechaDeclaracion: new Date().toISOString().split('T')[0],
        estadoContribuyente: 'activo',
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
      this.editingCliente = null;
      this.errorMessage = '';
      this.isClosing = false;
      this.closeTimeoutId = null;
    }, 300);
  }

  guardar(): void {
    if (this.isClosing) return;
    
    const clienteData = {
      ...this.nuevoCliente,
      fechaDeclaracion: new Date(this.nuevoCliente.fechaDeclaracion)
    };

    if (this.editingCliente) {
      const result = this.clienteService.update(this.editingCliente.id, clienteData);
      if (!result.success) {
        this.errorMessage = result.error || 'Error al actualizar';
        return;
      }
    } else {
      const result = this.clienteService.create(clienteData);
      if (!result.success) {
        this.errorMessage = result.error || 'Error al crear';
        return;
      }
    }
    this.cargarClientes();
    this.cerrarModal();
  }

  ngOnDestroy(): void {
    if (this.closeTimeoutId) {
      clearTimeout(this.closeTimeoutId);
    }
  }

  eliminar(cliente: Cliente): void {
    if (confirm(`¿Estás seguro de eliminar a "${cliente.razonSocial}"?`)) {
      this.clienteService.delete(cliente.id);
      this.cargarClientes();
    }
  }

  getEstadoClass(estado: string): string {
    const classes: Record<string, string> = {
      'activo': 'bg-green-100 text-green-800',
      'suspendido': 'bg-yellow-100 text-yellow-800',
      'cancelado': 'bg-red-100 text-red-800'
    };
    return classes[estado] || 'bg-gray-100 text-gray-800';
  }

  formatDate(date: Date): string {
    return new Intl.DateTimeFormat('es-EC').format(new Date(date));
  }
}
