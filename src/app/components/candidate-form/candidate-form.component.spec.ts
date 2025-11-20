import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideAnimations } from '@angular/platform-browser/animations';
import { CandidateFormComponent } from './candidate-form.component';
import { CandidateService } from '../../services/candidate.service';
import { of, Subject } from 'rxjs';

describe('CandidateFormComponent', () => {
  let component: CandidateFormComponent;
  let fixture: ComponentFixture<CandidateFormComponent>;
  let candidateService: jasmine.SpyObj<CandidateService>;
  let errorSubject: Subject<string>;

  beforeEach(async () => {
    errorSubject = new Subject<string>();

    const candidateServiceSpy = jasmine.createSpyObj(
      'CandidateService',
      ['uploadCandidate'],
      {
        error$: errorSubject.asObservable(),
      }
    );

    await TestBed.configureTestingModule({
      imports: [CandidateFormComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideAnimations(),
        { provide: CandidateService, useValue: candidateServiceSpy },
      ],
    }).compileComponents();

    candidateService = TestBed.inject(
      CandidateService
    ) as jasmine.SpyObj<CandidateService>;
    fixture = TestBed.createComponent(CandidateFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('debe crear el componente', () => {
    expect(component).toBeTruthy();
  });

  it('debe inicializar el formulario con validaciones', () => {
    expect(component.candidateForm).toBeDefined();
    expect(component.candidateForm.get('name')).toBeDefined();
    expect(component.candidateForm.get('surname')).toBeDefined();
    expect(component.candidateForm.get('file')).toBeDefined();

    expect(component.candidateForm.get('name')?.hasError('required')).toBeTrue();
    expect(component.candidateForm.get('surname')?.hasError('required')).toBeTrue();
  });

  it('debe validar nombre mínimo de 2 caracteres', () => {
    const nameControl = component.candidateForm.get('name');
    nameControl?.setValue('J');
    expect(nameControl?.hasError('minlength')).toBeTrue();

    nameControl?.setValue('Juan');
    expect(nameControl?.hasError('minlength')).toBeFalse();
  });

  it('debe validar formato de archivo', () => {
    const mockFile = new File(['test'], 'test.txt', { type: 'text/plain' });
    const event = {
      target: { files: [mockFile] },
    } as unknown as Event;

    component.onFileSelected(event);
    expect(component.candidateForm.get('file')?.value).toBeNull();
    expect(component.selectedFileName()).toBeNull();
  });

  it('debe aceptar archivo Excel válido', () => {
    const mockFile = new File(['test'], 'test.xlsx', {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });
    const event = {
      target: { files: [mockFile] },
    } as unknown as Event;

    component.onFileSelected(event);
    expect(component.candidateForm.get('file')?.value).toBeTruthy();
    expect(component.selectedFileName()).toBe('test.xlsx');
  });

  it('debe enviar formulario válido', () => {
    const mockCandidate = {
      name: 'Juan',
      surname: 'Pérez',
      seniority: 'senior' as const,
      years: 5,
      availability: true,
    };

    candidateService.uploadCandidate.and.returnValue(of(mockCandidate));

    const mockFile = new File(['test'], 'test.xlsx', {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });

    component.candidateForm.patchValue({
      name: 'Juan',
      surname: 'Pérez',
      file: mockFile,
    });

    component.onSubmit();

    expect(candidateService.uploadCandidate).toHaveBeenCalled();
  });

  it('debe mostrar mensaje de error para campos obligatorios', () => {
    const nameControl = component.candidateForm.get('name');
    nameControl?.markAsTouched();

    const errorMessage = component.getErrorMessage('name');
    expect(errorMessage).toBe('Este campo es obligatorio');
  });
});
