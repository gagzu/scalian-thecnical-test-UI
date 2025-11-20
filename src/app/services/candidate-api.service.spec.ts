import { TestBed } from '@angular/core/testing';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { CandidateApiService } from './candidate-api.service';
import { CandidateFormData } from '../models/candidate.model';
import { provideHttpClient } from '@angular/common/http';

describe('CandidateApiService', () => {
  let service: CandidateApiService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(CandidateApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('debe crear el servicio', () => {
    expect(service).toBeTruthy();
  });

  it('debe enviar candidato y recibir respuesta', () => {
    const mockFile = new File(['test'], 'test.xlsx', {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });

    const formData: CandidateFormData = {
      name: 'Juan',
      surname: 'Pérez',
      file: mockFile,
    };

    const mockResponse = {
      name: 'Juan',
      surname: 'Pérez',
      seniority: 'senior' as const,
      years: 5,
      availability: true,
    };

    service.uploadCandidate(formData).subscribe((candidate) => {
      expect(candidate.name).toBe('Juan');
      expect(candidate.surname).toBe('Pérez');
      expect(candidate.seniority).toBe('senior');
      expect(candidate.years).toBe(5);
      expect(candidate.availability).toBe(true);
    });

    const req = httpMock.expectOne('http://localhost:3000/api/candidates/upload');
    expect(req.request.method).toBe('POST');
    req.flush(mockResponse);
  });

  it('debe manejar errores del servidor', () => {
    const mockFile = new File(['test'], 'test.xlsx', {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });

    const formData: CandidateFormData = {
      name: 'Test',
      surname: 'Error',
      file: mockFile,
    };

    service.uploadCandidate(formData).subscribe({
      next: () => fail('debería haber fallado'),
      error: (error) => {
        expect(error).toBeTruthy();
        expect(error.message).toContain('Error del servidor');
      },
    });

    const req = httpMock.expectOne('http://localhost:3000/api/candidates/upload');
    req.flush('Error', { status: 500, statusText: 'Internal Server Error' });
  });
});
