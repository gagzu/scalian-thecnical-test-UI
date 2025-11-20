import { Injectable, inject, signal } from '@angular/core';
import { Observable, from, Subject } from 'rxjs';
import { tap, switchMap, catchError } from 'rxjs/operators';
import { CandidateApiService } from './candidate-api.service';
import { StorageService } from './storage.service';
import { Candidate, CandidateFormData } from '../models/candidate.model';

/**
 * Servicio principal de candidatos
 * Coordina la comunicación con el API y la persistencia local
 * Mantiene el estado reactivo de los candidatos
 */
@Injectable({
  providedIn: 'root',
})
export class CandidateService {
  private readonly apiService = inject(CandidateApiService);
  private readonly storageService = inject(StorageService);

  // Signal para mantener el estado de los candidatos
  readonly candidates = signal<Candidate[]>([]);

  // Subject para notificar errores
  private readonly errorSubject = new Subject<string>();
  readonly error$ = this.errorSubject.asObservable();

  constructor() {
    // Cargar candidatos al inicializar el servicio
    this.loadCandidatesFromStorage();
  }

  /**
   * Carga candidatos desde IndexedDB
   */
  private async loadCandidatesFromStorage(): Promise<void> {
    try {
      const candidates = await this.storageService.getAllCandidates();
      this.candidates.set(candidates);
    } catch (error) {
      console.error('Error cargando candidatos:', error);
      this.errorSubject.next('Error al cargar candidatos almacenados');
    }
  }

  /**
   * Sube un candidato y lo persiste incrementalmente
   */
  uploadCandidate(formData: CandidateFormData): Observable<Candidate> {
    return this.apiService.uploadCandidate(formData).pipe(
      switchMap((candidate) => from(this.saveCandidateLocally(candidate))),
      tap(() => {
        // Recargar la lista después de guardar
        this.loadCandidatesFromStorage();
      }),
      catchError((error) => {
        this.errorSubject.next(error.message);
        throw error;
      })
    );
  }

  /**
   * Guarda un candidato localmente
   */
  private async saveCandidateLocally(candidate: Candidate): Promise<Candidate> {
    await this.storageService.saveCandidate(candidate);
    return candidate;
  }

  /**
   * Elimina un candidato
   */
  async deleteCandidate(id: string): Promise<void> {
    try {
      await this.storageService.deleteCandidate(id);
      await this.loadCandidatesFromStorage();
    } catch (error) {
      console.error('Error eliminando candidato:', error);
      this.errorSubject.next('Error al eliminar el candidato');
      throw error;
    }
  }

  /**
   * Limpia todos los candidatos
   */
  async clearAllCandidates(): Promise<void> {
    try {
      await this.storageService.clearAllCandidates();
      this.candidates.set([]);
    } catch (error) {
      console.error('Error limpiando candidatos:', error);
      this.errorSubject.next('Error al limpiar los candidatos');
      throw error;
    }
  }

  /**
   * Recarga candidatos desde el almacenamiento
   */
  async reloadCandidates(): Promise<void> {
    await this.loadCandidatesFromStorage();
  }
}
