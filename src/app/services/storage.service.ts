import { Injectable } from '@angular/core';
import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { Candidate } from '../models/candidate.model';

/**
 * Schema de la base de datos IndexedDB
 */
interface CandidateDB extends DBSchema {
  candidates: {
    key: string;
    value: Candidate;
    indexes: { 'by-date': Date };
  };
}

/**
 * Servicio de persistencia usando IndexedDB
 *
 * Se eligió IndexedDB sobre localStorage por las siguientes razones:
 * 1. Mayor capacidad de almacenamiento (sin límite de 5-10MB)
 * 2. Soporte para índices y búsquedas más eficientes
 * 3. API asíncrona que no bloquea el thread principal
 * 4. Mejor rendimiento con grandes volúmenes de datos
 * 5. Soporte para transacciones ACID
 */
@Injectable({
  providedIn: 'root',
})
export class StorageService {
  private readonly DB_NAME = 'candidates-db';
  private readonly DB_VERSION = 1;
  private readonly STORE_NAME = 'candidates';
  private dbPromise: Promise<IDBPDatabase<CandidateDB>>;

  constructor() {
    this.dbPromise = this.initDB();
  }

  /**
   * Inicializa la base de datos IndexedDB
   */
  private async initDB(): Promise<IDBPDatabase<CandidateDB>> {
    return openDB<CandidateDB>(this.DB_NAME, this.DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('candidates')) {
          const store = db.createObjectStore('candidates', {
            keyPath: 'id',
          });
          store.createIndex('by-date', 'createdAt');
        }
      },
    });
  }

  /**
   * Guarda un candidato en IndexedDB
   */
  async saveCandidate(candidate: Candidate): Promise<void> {
    const db = await this.dbPromise;
    const candidateWithId: Candidate = {
      ...candidate,
      id: candidate.id || this.generateId(),
      createdAt: candidate.createdAt || new Date(),
    };
    await db.put(this.STORE_NAME, candidateWithId);
  }

  /**
   * Obtiene todos los candidatos almacenados
   */
  async getAllCandidates(): Promise<Candidate[]> {
    const db = await this.dbPromise;
    return db.getAll(this.STORE_NAME);
  }

  /**
   * Obtiene un candidato por su ID
   */
  async getCandidateById(id: string): Promise<Candidate | undefined> {
    const db = await this.dbPromise;
    return db.get(this.STORE_NAME, id);
  }

  /**
   * Elimina un candidato por su ID
   */
  async deleteCandidate(id: string): Promise<void> {
    const db = await this.dbPromise;
    await db.delete(this.STORE_NAME, id);
  }

  /**
   * Limpia todos los candidatos
   */
  async clearAllCandidates(): Promise<void> {
    const db = await this.dbPromise;
    await db.clear(this.STORE_NAME);
  }

  /**
   * Genera un ID único para el candidato
   */
  private generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
}
