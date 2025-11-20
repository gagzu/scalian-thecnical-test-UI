import { TestBed } from '@angular/core/testing';
import { StorageService } from './storage.service';
import { Candidate } from '../models/candidate.model';

describe('StorageService', () => {
  let service: StorageService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(StorageService);
  });

  it('debe crear el servicio', () => {
    expect(service).toBeTruthy();
  });

  it('debe guardar y recuperar un candidato', async () => {
    const candidate: Candidate = {
      name: 'Juan',
      surname: 'Pérez',
      seniority: 'senior',
      years: 5,
      availability: true,
    };

    await service.saveCandidate(candidate);
    const candidates = await service.getAllCandidates();

    expect(candidates.length).toBeGreaterThan(0);
    const saved = candidates.find((c) => c.name === 'Juan' && c.surname === 'Pérez');
    expect(saved).toBeDefined();
    expect(saved?.seniority).toBe('senior');
    expect(saved?.years).toBe(5);
  });

  it('debe eliminar un candidato', async () => {
    const candidate: Candidate = {
      name: 'Ana',
      surname: 'García',
      seniority: 'junior',
      years: 2,
      availability: false,
    };

    await service.saveCandidate(candidate);
    const candidates = await service.getAllCandidates();
    const saved = candidates.find((c) => c.name === 'Ana');

    if (saved && saved.id) {
      await service.deleteCandidate(saved.id);
      const afterDelete = await service.getAllCandidates();
      const deleted = afterDelete.find((c) => c.id === saved.id);
      expect(deleted).toBeUndefined();
    }
  });

  it('debe limpiar todos los candidatos', async () => {
    const candidate: Candidate = {
      name: 'Test',
      surname: 'User',
      seniority: 'junior',
      years: 1,
      availability: true,
    };

    await service.saveCandidate(candidate);
    await service.clearAllCandidates();
    const candidates = await service.getAllCandidates();

    expect(candidates.length).toBe(0);
  });
});
