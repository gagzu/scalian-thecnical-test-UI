import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideAnimations } from '@angular/platform-browser/animations';
import { CandidatesTableComponent } from './candidates-table.component';
import { CandidateService } from '../../services/candidate.service';
import { signal } from '@angular/core';

describe('CandidatesTableComponent', () => {
  let component: CandidatesTableComponent;
  let fixture: ComponentFixture<CandidatesTableComponent>;
  let candidateService: jasmine.SpyObj<CandidateService>;

  beforeEach(async () => {
    const candidateServiceSpy = jasmine.createSpyObj(
      'CandidateService',
      ['deleteCandidate', 'clearAllCandidates', 'reloadCandidates'],
      {
        candidates: signal([
          {
            id: '1',
            name: 'Juan',
            surname: 'Pérez',
            seniority: 'senior',
            years: 5,
            availability: true,
          },
          {
            id: '2',
            name: 'Ana',
            surname: 'García',
            seniority: 'junior',
            years: 2,
            availability: false,
          },
        ]),
      }
    );

    await TestBed.configureTestingModule({
      imports: [CandidatesTableComponent],
      providers: [
        provideAnimations(),
        { provide: CandidateService, useValue: candidateServiceSpy },
      ],
    }).compileComponents();

    candidateService = TestBed.inject(
      CandidateService
    ) as jasmine.SpyObj<CandidateService>;
    fixture = TestBed.createComponent(CandidatesTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('debe crear el componente', () => {
    expect(component).toBeTruthy();
  });

  it('debe mostrar las columnas correctas', () => {
    expect(component.displayedColumns).toEqual([
      'name',
      'surname',
      'seniority',
      'years',
      'availability',
      'actions',
    ]);
  });

  it('debe formatear disponibilidad correctamente', () => {
    expect(component.formatAvailability(true)).toBe('Sí');
    expect(component.formatAvailability(false)).toBe('No');
  });

  it('debe obtener clase CSS correcta para seniority', () => {
    expect(component.getSeniorityClass('senior')).toBe('seniority-senior');
    expect(component.getSeniorityClass('junior')).toBe('seniority-junior');
  });

  it('debe obtener icono correcto para disponibilidad', () => {
    expect(component.getAvailabilityIcon(true)).toBe('check_circle');
    expect(component.getAvailabilityIcon(false)).toBe('cancel');
  });

  it('debe obtener clase CSS correcta para disponibilidad', () => {
    expect(component.getAvailabilityClass(true)).toBe('available');
    expect(component.getAvailabilityClass(false)).toBe('not-available');
  });

  it('debe contar candidatos correctamente', () => {
    expect(component.candidatesCount()).toBe(2);
  });

  it('debe llamar a reloadCandidates del servicio', async () => {
    candidateService.reloadCandidates.and.returnValue(Promise.resolve());
    await component.reloadCandidates();
    expect(candidateService.reloadCandidates).toHaveBeenCalled();
  });
});
