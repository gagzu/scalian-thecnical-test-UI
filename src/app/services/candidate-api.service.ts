import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import {
  CandidateFormData,
  CandidateApiResponse,
  Candidate,
} from '../models/candidate.model';

/**
 * Servicio para comunicación con el backend
 * Maneja el envío de formularios multipart/form-data
 */
@Injectable({
  providedIn: 'root',
})
export class CandidateApiService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/candidates/upload`;

  /**
   * Sube un candidato al backend
   * @param formData Datos del formulario (nombre, apellido y archivo)
   * @returns Observable con los datos del candidato procesado
   */
  uploadCandidate(formData: CandidateFormData): Observable<Candidate> {
    const formDataToSend = this.buildFormData(formData);

    return this.http.post<CandidateApiResponse>(this.apiUrl, formDataToSend).pipe(
      map((response) => this.mapResponseToCandidate(response)),
      catchError(this.handleError)
    );
  }

  /**
   * Construye el FormData para envío multipart
   */
  private buildFormData(data: CandidateFormData): FormData {
    const formData = new FormData();
    formData.append('name', data.name);
    formData.append('surname', data.surname);
    if (data.file) {
      formData.append('file', data.file, data.file.name);
    }
    return formData;
  }

  /**
   * Mapea la respuesta del API a un objeto Candidate
   */
  private mapResponseToCandidate(response: CandidateApiResponse): Candidate {
    return {
      name: response.name,
      surname: response.surname,
      seniority: response.seniority,
      years: response.years,
      availability: response.availability,
      createdAt: new Date(),
    };
  }

  /**
   * Maneja errores de las peticiones HTTP
   */
  private handleError(error: HttpErrorResponse): Observable<never> {
    let errorMessage = 'Ocurrió un error desconocido';

    if (error.error instanceof ErrorEvent) {
      // Error del lado del cliente
      errorMessage = `Error: ${error.error.message}`;
    } else {
      // Error del lado del servidor
      if (error.status === 400) {
        errorMessage =
          error.error?.message ||
          'Datos inválidos. Por favor verifica el formulario y el archivo Excel.';
      } else if (error.status === 500) {
        errorMessage = 'Error del servidor. Por favor intenta nuevamente más tarde.';
      } else if (error.status === 0) {
        errorMessage =
          'No se pudo conectar con el servidor. Verifica que el backend esté ejecutándose.';
      } else {
        errorMessage = `Error del servidor: ${error.status} - ${error.message}`;
      }
    }

    return throwError(() => new Error(errorMessage));
  }
}
