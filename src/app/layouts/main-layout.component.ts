import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, NavigationEnd } from '@angular/router';
import { AuthService } from '../core/services/auth.service';
import { Usuario } from '../core/models';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="min-h-screen bg-gray-50 flex overflow-x-hidden">
      <!-- Sidebar (Desktop) -->
      <aside class="hidden md:flex flex-col w-64 bg-white border-r border-gray-200 fixed h-full">
        <!-- Logo -->
        <div class="h-16 flex items-center gap-3 px-4 border-b border-gray-200">
          <div class="w-10 h-10 bg-primary-600 rounded-lg flex items-center justify-center">
            <span class="text-white font-bold text-lg">C</span>
          </div>
          <span class="text-xl font-bold text-gray-900">Conenma</span>
        </div>
        
        <!-- Navigation -->
        <nav class="flex-1 py-4">
          <div class="flex flex-col px-2 gap-1">
            <a 
              routerLink="/dashboard"
              routerLinkActive="bg-primary-50 text-primary-600"
              class="flex items-center gap-3 py-3 px-3 text-gray-600 hover:bg-gray-50 hover:text-primary-600 transition-all rounded-lg"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"></path>
              </svg>
              <span class="text-sm font-medium">Inicio</span>
            </a>
            
            <a 
              routerLink="/productos"
              routerLinkActive="bg-primary-50 text-primary-600"
              class="flex items-center gap-3 py-3 px-3 text-gray-600 hover:bg-gray-50 hover:text-primary-600 transition-all rounded-lg"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"></path>
              </svg>
              <span class="text-sm font-medium">Productos</span>
            </a>
            
            <a 
              routerLink="/clientes"
              routerLinkActive="bg-primary-50 text-primary-600"
              class="flex items-center gap-3 py-3 px-3 text-gray-600 hover:bg-gray-50 hover:text-primary-600 transition-all rounded-lg"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path>
              </svg>
              <span class="text-sm font-medium">Clientes</span>
            </a>
            
            <a 
              routerLink="/ordenes"
              routerLinkActive="bg-primary-50 text-primary-600"
              class="flex items-center gap-3 py-3 px-3 text-gray-600 hover:bg-gray-50 hover:text-primary-600 transition-all rounded-lg"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"></path>
              </svg>
              <span class="text-sm font-medium">Órdenes</span>
            </a>
            
            <a 
              routerLink="/cuentas-cobrar"
              routerLinkActive="bg-primary-50 text-primary-600"
              class="flex items-center gap-3 py-3 px-3 text-gray-600 hover:bg-gray-50 hover:text-primary-600 transition-all rounded-lg"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
              </svg>
              <span class="text-sm font-medium">Cobrar</span>
            </a>
            
            <a 
              routerLink="/reportes"
              routerLinkActive="bg-primary-50 text-primary-600"
              class="flex items-center gap-3 py-3 px-3 text-gray-600 hover:bg-gray-50 hover:text-primary-600 transition-all rounded-lg"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
              </svg>
              <span class="text-sm font-medium">Reportes</span>
            </a>
          </div>
        </nav>
        
        <!-- Logout Button -->
        <div class="p-4 border-t border-gray-200">
          <button 
            (click)="logout()"
            class="flex items-center gap-3 w-full py-3 px-3 text-gray-600 hover:text-red-600 hover:bg-red-50 transition-colors rounded-lg"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path>
            </svg>
            <span class="text-sm font-medium">Cerrar Sesión</span>
          </button>
        </div>
      </aside>

      <!-- Main Content Area -->
      <div class="flex-1 md:ml-64 overflow-x-hidden">
        <!-- Header -->
        <header class="bg-white border-b border-gray-200 sticky top-0 z-40">
          <div class="flex items-center justify-between h-16 px-4">
            <!-- Title (Mobile) -->
            <h1 class="text-lg font-semibold text-gray-900">Conenma</h1>

            <!-- Right Side: User Menu -->
            <div class="flex items-center gap-3">
              <!-- User Avatar -->
              <div class="flex items-center gap-2">
                <div class="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center" aria-hidden="true">
                  <span class="text-primary-700 font-semibold text-sm">{{ getUserInitial() }}</span>
                </div>
                <span class="hidden sm:block text-sm text-gray-700">{{ currentUser?.nombre }}</span>
              </div>

              <!-- Logout Button -->
              <button 
                (click)="logout()"
                class="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                title="Cerrar sesión"
                aria-label="Cerrar sesión"
              >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path>
                </svg>
              </button>
            </div>
          </div>
        </header>

        <!-- Page Content -->
        <main class="pb-20 md:pb-0 overflow-x-hidden">
          <router-outlet></router-outlet>
        </main>
      </div>

      <!-- Mobile Bottom Navigation - Full Width & Accessible -->
      <nav class="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-40 shadow-lg" aria-label="Navegación principal">
        <div class="flex justify-around items-center h-16">
          <!-- Inicio -->
          <a 
            routerLink="/dashboard"
            routerLinkActive="text-primary-600"
            [routerLinkActiveOptions]="{exact: true}"
            class="flex flex-col items-center justify-center flex-1 h-full text-gray-500 hover:text-primary-600 transition-colors"
            aria-label="Ir a Inicio"
            [attr.aria-current]="isActive('/dashboard') ? 'page' : null"
          >
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"></path>
            </svg>
            <span class="text-xs mt-1 font-medium">Inicio</span>
          </a>
          
          <!-- Productos -->
          <a 
            routerLink="/productos"
            routerLinkActive="text-primary-600"
            class="flex flex-col items-center justify-center flex-1 h-full text-gray-500 hover:text-primary-600 transition-colors"
            aria-label="Ir a Productos"
            [attr.aria-current]="isActive('/productos') ? 'page' : null"
          >
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"></path>
            </svg>
            <span class="text-xs mt-1 font-medium">Productos</span>
          </a>
          
          <!-- Clientes -->
          <a 
            routerLink="/clientes"
            routerLinkActive="text-primary-600"
            class="flex flex-col items-center justify-center flex-1 h-full text-gray-500 hover:text-primary-600 transition-colors"
            aria-label="Ir a Clientes"
            [attr.aria-current]="isActive('/clientes') ? 'page' : null"
          >
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path>
            </svg>
            <span class="text-xs mt-1 font-medium">Clientes</span>
          </a>
          
          <!-- Órdenes -->
          <a 
            routerLink="/ordenes"
            routerLinkActive="text-primary-600"
            class="flex flex-col items-center justify-center flex-1 h-full text-gray-500 hover:text-primary-600 transition-colors"
            aria-label="Ir a Órdenes"
            [attr.aria-current]="isActive('/ordenes') ? 'page' : null"
          >
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"></path>
            </svg>
            <span class="text-xs mt-1 font-medium">Órdenes</span>
          </a>
          
          <!-- Cobrar -->
          <a 
            routerLink="/cuentas-cobrar"
            routerLinkActive="text-primary-600"
            class="flex flex-col items-center justify-center flex-1 h-full text-gray-500 hover:text-primary-600 transition-colors"
            aria-label="Ir a Cuentas por Cobrar"
            [attr.aria-current]="isActive('/cuentas-cobrar') ? 'page' : null"
          >
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
            </svg>
            <span class="text-xs mt-1 font-medium">Cobrar</span>
          </a>
          
          <!-- Reportes -->
          <a 
            routerLink="/reportes"
            routerLinkActive="text-primary-600"
            class="flex flex-col items-center justify-center flex-1 h-full text-gray-500 hover:text-primary-600 transition-colors"
            aria-label="Ir a Reportes"
            [attr.aria-current]="isActive('/reportes') ? 'page' : null"
          >
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
            </svg>
            <span class="text-xs mt-1 font-medium">Reportes</span>
          </a>
        </div>
      </nav>
    </div>
  `
})
export class MainLayoutComponent implements OnInit {
  currentUser: Usuario | null = null;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
    
    if (!this.currentUser) {
      this.router.navigate(['/login']);
    }
  }

  getUserInitial(): string {
    if (!this.currentUser?.nombre) return '?';
    return this.currentUser.nombre.charAt(0).toUpperCase();
  }

  isActive(path: string): boolean {
    return this.router.url === path || this.router.url.startsWith(path + '/');
  }

  logout(): void {
    if (confirm('¿Estás seguro de cerrar sesión?')) {
      this.authService.logout();
      this.router.navigate(['/login']);
    }
  }
}
