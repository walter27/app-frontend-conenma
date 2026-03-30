import { Injectable } from '@angular/core';

const STORAGE_PREFIX = 'conenma_';

@Injectable({
  providedIn: 'root'
})
export class StorageService {
  /**
   * Gets an item from localStorage
   */
  get<T>(key: string): T | null {
    try {
      const item = localStorage.getItem(STORAGE_PREFIX + key);
      return item ? JSON.parse(item) : null;
    } catch (error) {
      const errorDetails = this.getErrorDetails(error);
      console.error(`Error reading from localStorage: ${key} - ${errorDetails}`, error);
      return null;
    }
  }

  /**
   * Sets an item in localStorage
   */
  set<T>(key: string, value: T): boolean {
    try {
      localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
      return true;
    } catch (error) {
      const errorDetails = this.getErrorDetails(error);
      console.error(`Error writing to localStorage: ${key} - ${errorDetails}`, error);
      return false;
    }
  }

  /**
   * Helper to extract meaningful error details
   */
  private getErrorDetails(error: unknown): string {
    if (error instanceof DOMException) {
      // Quota exceeded errors
      if (error.name === 'QuotaExceededError' || error.code === 22) {
        return 'Quota exceeded - localStorage is full';
      }
      // Other DOM exceptions
      return `${error.name}: ${error.message}`;
    }
    if (error instanceof SyntaxError) {
      return `Corrupted data - JSON parse failed: ${error.message}`;
    }
    if (error instanceof Error) {
      return error.message;
    }
    return 'Unknown error';
  }

  /**
   * Removes an item from localStorage
   */
  remove(key: string): boolean {
    try {
      localStorage.removeItem(STORAGE_PREFIX + key);
      return true;
    } catch (error) {
      const errorDetails = this.getErrorDetails(error);
      console.error(`Error removing from localStorage: ${key} - ${errorDetails}`, error);
      return false;
    }
  }

  /**
   * Clears all app data from localStorage
   */
  clear(): boolean {
    try {
      const keysToRemove: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith(STORAGE_PREFIX)) {
          keysToRemove.push(key);
        }
      }
      keysToRemove.forEach(key => localStorage.removeItem(key));
      return true;
    } catch (error) {
      const errorDetails = this.getErrorDetails(error);
      console.error(`Error clearing localStorage - ${errorDetails}`, error);
      return false;
    }
  }
}
