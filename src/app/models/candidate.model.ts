/**
 * Modelo de candidato que representa los datos almacenados
 */
export interface Candidate {
  id?: string;
  name: string;
  surname: string;
  seniority: 'junior' | 'senior';
  years: number;
  availability: boolean;
  createdAt?: Date;
}

/**
 * DTO para el formulario de candidato
 */
export interface CandidateFormData {
  name: string;
  surname: string;
  file: File | null;
}

/**
 * Respuesta del backend al subir un candidato
 */
export interface CandidateApiResponse {
  name: string;
  surname: string;
  seniority: 'junior' | 'senior';
  years: number;
  availability: boolean;
}
