export type UsuarioRol = 'admin' | 'vendedor';

export interface Usuario {
  id: string;
  email: string;
  passwordHash: string;
  nombre: string;
  rol: UsuarioRol;
  activo: boolean;
  createdAt: Date;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  success: boolean;
  usuario?: Usuario;
  error?: string;
}
