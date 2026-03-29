/**
 * AuthService Unit Tests
 * Testing the service without Angular TestBed for faster tests
 */

import { AuthService } from './auth.service';
import { StorageService } from './storage.service';
import { Usuario } from '../models';

describe('AuthService', () => {
  let service: AuthService;
  let mockStorage: {
    get: jest.Mock;
    set: jest.Mock;
    remove: jest.Mock;
  };

  const mockUsuario: Usuario = {
    id: '1',
    email: 'admin@conenma.com',
    passwordHash: '39c43b7d', // simpleHash('admin123')
    nombre: 'Administrador',
    rol: 'admin',
    activo: true,
    createdAt: new Date()
  };

  beforeEach(() => {
    mockStorage = {
      get: jest.fn(),
      set: jest.fn(),
      remove: jest.fn()
    };
    service = new AuthService(mockStorage as unknown as StorageService);
  });

  describe('login', () => {
    it('should return success when credentials are valid', () => {
      mockStorage.get.mockReturnValue([mockUsuario]);
      
      const result = service.login('admin@conenma.com', 'admin123');
      
      expect(result.success).toBe(true);
      expect(result.usuario).toBeDefined();
      expect(result.usuario?.email).toBe('admin@conenma.com');
    });

    it('should return error when email is not found', () => {
      mockStorage.get.mockReturnValue([]);
      
      const result = service.login('noexiste@conenma.com', 'password');
      
      expect(result.success).toBe(false);
      expect(result.error).toBe('Credenciales inválidas');
    });

    it('should return error when password is incorrect', () => {
      mockStorage.get.mockReturnValue([mockUsuario]);
      
      const result = service.login('admin@conenma.com', 'wrongpassword');
      
      expect(result.success).toBe(false);
      expect(result.error).toBe('Credenciales inválidas');
    });

    it('should return error when user is inactive', () => {
      const inactiveUser = { ...mockUsuario, activo: false };
      mockStorage.get.mockReturnValue([inactiveUser]);
      
      const result = service.login('admin@conenma.com', 'admin123');
      
      expect(result.success).toBe(false);
      expect(result.error).toBe('Usuario inactivo');
    });

    it('should store session on successful login', () => {
      mockStorage.get.mockReturnValue([mockUsuario]);
      
      service.login('admin@conenma.com', 'admin123');
      
      expect(mockStorage.set).toHaveBeenCalledWith(
        'session',
        expect.objectContaining({
          usuarioId: mockUsuario.id,
          email: mockUsuario.email
        })
      );
    });
  });

  describe('logout', () => {
    it('should clear session from storage', () => {
      mockStorage.get.mockReturnValue({ usuarioId: '1', email: 'admin@conenma.com' });
      
      service.logout();
      
      expect(mockStorage.remove).toHaveBeenCalledWith('session');
    });
  });

  describe('getCurrentUser', () => {
    it('should return user from session when exists', () => {
      mockStorage.get
        .mockReturnValueOnce({ usuarioId: '1', email: 'admin@conenma.com' })
        .mockReturnValueOnce([mockUsuario]);
      
      const user = service.getCurrentUser();
      
      expect(user).toBeDefined();
      expect(user?.email).toBe('admin@conenma.com');
    });

    it('should return null when no session', () => {
      mockStorage.get.mockReturnValue(null);
      
      const user = service.getCurrentUser();
      
      expect(user).toBeNull();
    });
  });

  describe('isAuthenticated', () => {
    it('should return true when session exists', () => {
      mockStorage.get.mockReturnValue({ usuarioId: '1', email: 'admin@conenma.com' });
      
      const isAuth = service.isAuthenticated();
      
      expect(isAuth).toBe(true);
    });

    it('should return false when no session', () => {
      mockStorage.get.mockReturnValue(null);
      
      const isAuth = service.isAuthenticated();
      
      expect(isAuth).toBe(false);
    });
  });

  describe('initializeDefaultUser', () => {
    it('should not create default user if users already exist', () => {
      mockStorage.get.mockReturnValue([mockUsuario]);
      
      service.initializeDefaultUser();
      
      expect(mockStorage.set).not.toHaveBeenCalled();
    });

    it('should create default admin user if no users exist', () => {
      mockStorage.get.mockReturnValue(null);
      
      service.initializeDefaultUser();
      
      expect(mockStorage.set).toHaveBeenCalledWith(
        'usuarios',
        expect.arrayContaining([
          expect.objectContaining({
            email: 'admin@conenma.com',
            rol: 'admin'
          })
        ])
      );
    });
  });
});
