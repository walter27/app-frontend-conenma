import { Injectable } from '@angular/core';
import { StorageService } from './storage.service';
import { Usuario, LoginResponse, UsuarioRol } from '../models';
import { simpleHash } from '../utils/crypto.utils';

const USUARIOS_KEY = 'usuarios';
const SESSION_KEY = 'session';

interface Session {
  usuarioId: string;
  email: string;
  nombre: string;
  rol: UsuarioRol;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private usuariosCache: Usuario[] | null = null;

  constructor(private storage: StorageService) {}

  /**
   * Inicializa el usuario admin por defecto si no existe
   */
  initializeDefaultUser(): void {
    const usuarios = this.getUsuarios();
    if (!usuarios || usuarios.length === 0) {
      const adminUsuario: Usuario = {
        id: this.generateId(),
        email: 'admin@conenma.com',
        passwordHash: simpleHash(this.getAdminPassword()),
        nombre: 'Administrador',
        rol: 'admin',
        activo: true,
        createdAt: new Date()
      };
      this.saveUsuarios([adminUsuario]);
    }
  }

  /**
   * Autentica un usuario con email y password
   */
  login(email: string, password: string): LoginResponse {
    const usuarios = this.getUsuarios();
    
    if (!usuarios || usuarios.length === 0) {
      return { success: false, error: 'Credenciales inválidas' };
    }

    const usuario = usuarios.find(u => u.email.toLowerCase() === email.toLowerCase());
    
    if (!usuario) {
      return { success: false, error: 'Credenciales inválidas' };
    }

    if (!usuario.activo) {
      return { success: false, error: 'Usuario inactivo' };
    }

    const passwordHash = simpleHash(password);
    if (usuario.passwordHash !== passwordHash) {
      return { success: false, error: 'Credenciales inválidas' };
    }

    // Crear sesión
    const session: Session = {
      usuarioId: usuario.id,
      email: usuario.email,
      nombre: usuario.nombre,
      rol: usuario.rol
    };
    this.storage.set(SESSION_KEY, session);

    // No devolver el passwordHash
    const { passwordHash: _, ...usuarioSinPassword } = usuario;
    return { success: true, usuario: usuarioSinPassword as Usuario };
  }

  /**
   * Cierra la sesión actual
   */
  logout(): void {
    this.storage.remove(SESSION_KEY);
  }

  /**
   * Obtiene el usuario actual de la sesión
   */
  getCurrentUser(): Usuario | null {
    const session = this.storage.get<Session>(SESSION_KEY);
    if (!session) return null;

    const usuarios = this.getUsuarios();
    const usuario = usuarios?.find(u => u.id === session.usuarioId);
    
    if (!usuario) return null;

    const { passwordHash: _, ...usuarioSinPassword } = usuario;
    return usuarioSinPassword as Usuario;
  }

  /**
   * Verifica si hay un usuario autenticado
   */
  isAuthenticated(): boolean {
    const session = this.storage.get<Session>(SESSION_KEY);
    return session !== null;
  }

  /**
   * Obtiene todos los usuarios
   */
  getUsuarios(): Usuario[] | null {
    if (this.usuariosCache) {
      return this.usuariosCache;
    }
    const usuarios = this.storage.get<Usuario[]>(USUARIOS_KEY);
    if (usuarios) {
      this.usuariosCache = usuarios.map(u => ({
        ...u,
        createdAt: new Date(u.createdAt)
      }));
    }
    return this.usuariosCache;
  }

  /**
   * Guarda los usuarios
   */
  private saveUsuarios(usuarios: Usuario[]): void {
    this.usuariosCache = usuarios;
    this.storage.set(USUARIOS_KEY, usuarios);
  }

  /**
   * Obtiene la contraseña del admin desde environment o usa valor por defecto
   */
  private getAdminPassword(): string {
    // En Angular SPA, usar window.ENV configurado antes del bootstrap
    // o variable ADMIN_PASSWORD en localStorage para desarrollo
    if (typeof window !== 'undefined') {
      const env = (window as any).ENV;
      if (env?.ADMIN_PASSWORD) return env.ADMIN_PASSWORD;
      // Fallback para desarrollo: usar localStorage
      const devPassword = localStorage.getItem('DEV_ADMIN_PASSWORD');
      if (devPassword) return devPassword;
    }
    return 'admin123';
  }

  /**
   * Genera un ID único
   */
  private generateId(): string {
    return crypto.randomUUID();
  }
}
