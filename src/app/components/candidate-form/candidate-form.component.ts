import {
  Component,
  inject,
  signal,
  ChangeDetectionStrategy,
  OnDestroy,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatIconModule } from '@angular/material/icon';
import { Subject, takeUntil } from 'rxjs';
import { CandidateService } from '../../services/candidate.service';
import { CandidateFormData } from '../../models/candidate.model';

/**
 * Componente de formulario reactivo para carga de candidatos
 * Implementa OnPush para mejor rendimiento
 */
@Component({
  selector: 'app-candidate-form',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatCardModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatIconModule,
  ],
  templateUrl: './candidate-form.component.html',
  styleUrl: './candidate-form.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CandidateFormComponent implements OnDestroy {
  private readonly fb = inject(FormBuilder);
  private readonly candidateService = inject(CandidateService);
  private readonly snackBar = inject(MatSnackBar);
  private readonly destroy$ = new Subject<void>();

  readonly isSubmitting = signal(false);
  readonly selectedFileName = signal<string | null>(null);

  readonly candidateForm: FormGroup;

  // Constantes de validación
  readonly MAX_FILE_SIZE = 2 * 1024 * 1024; // 2MB
  readonly ALLOWED_EXTENSIONS = ['.xlsx', '.xls'];
  readonly ALLOWED_MIME_TYPES = [
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.ms-excel',
  ];

  constructor() {
    this.candidateForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      surname: ['', [Validators.required, Validators.minLength(2)]],
      file: [null, [Validators.required]],
    });

    // Suscribirse a errores del servicio
    this.candidateService.error$.pipe(takeUntil(this.destroy$)).subscribe((error) => {
      this.showError(error);
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Maneja la selección de archivo
   */
  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) {
      return;
    }

    const file = input.files[0];

    // Validar extensión
    const fileExtension = this.getFileExtension(file.name);
    if (!this.ALLOWED_EXTENSIONS.includes(fileExtension)) {
      this.showError(
        `Formato de archivo no válido. Solo se permiten archivos ${this.ALLOWED_EXTENSIONS.join(
          ', '
        )}`
      );
      this.candidateForm.patchValue({ file: null });
      this.selectedFileName.set(null);
      return;
    }

    // Validar tipo MIME
    if (!this.ALLOWED_MIME_TYPES.includes(file.type)) {
      this.showError('Tipo de archivo no válido. Solo se permiten archivos Excel.');
      this.candidateForm.patchValue({ file: null });
      this.selectedFileName.set(null);
      return;
    }

    // Validar tamaño
    if (file.size > this.MAX_FILE_SIZE) {
      this.showError(
        `El archivo es demasiado grande. Tamaño máximo: ${
          this.MAX_FILE_SIZE / 1024 / 1024
        }MB`
      );
      this.candidateForm.patchValue({ file: null });
      this.selectedFileName.set(null);
      return;
    }

    this.candidateForm.patchValue({ file });
    this.selectedFileName.set(file.name);
  }

  /**
   * Obtiene la extensión de un archivo
   */
  private getFileExtension(filename: string): string {
    return filename.substring(filename.lastIndexOf('.')).toLowerCase();
  }

  /**
   * Envía el formulario
   */
  onSubmit(): void {
    if (this.candidateForm.invalid || this.isSubmitting()) {
      this.markFormGroupTouched(this.candidateForm);
      return;
    }

    const formData: CandidateFormData = {
      name: this.candidateForm.value.name,
      surname: this.candidateForm.value.surname,
      file: this.candidateForm.value.file,
    };

    this.isSubmitting.set(true);

    this.candidateService
      .uploadCandidate(formData)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (candidate) => {
          this.isSubmitting.set(false);
          this.showSuccess(
            `Candidato ${candidate.name} ${candidate.surname} agregado correctamente`
          );
          this.resetForm();
        },
        error: () => {
          this.isSubmitting.set(false);
        },
      });
  }

  /**
   * Resetea el formulario
   */
  private resetForm(): void {
    this.candidateForm.reset();
    this.selectedFileName.set(null);
    Object.keys(this.candidateForm.controls).forEach((key) => {
      this.candidateForm.get(key)?.setErrors(null);
    });
  }

  /**
   * Marca todos los campos como touched para mostrar errores
   */
  private markFormGroupTouched(formGroup: FormGroup): void {
    Object.keys(formGroup.controls).forEach((key) => {
      const control = formGroup.get(key);
      control?.markAsTouched();
    });
  }

  /**
   * Muestra un mensaje de error
   */
  private showError(message: string): void {
    this.snackBar.open(message, 'Cerrar', {
      duration: 5000,
      panelClass: ['error-snackbar'],
      horizontalPosition: 'end',
      verticalPosition: 'top',
    });
  }

  /**
   * Muestra un mensaje de éxito
   */
  private showSuccess(message: string): void {
    this.snackBar.open(message, 'Cerrar', {
      duration: 3000,
      panelClass: ['success-snackbar'],
      horizontalPosition: 'end',
      verticalPosition: 'top',
    });
  }

  /**
   * Obtiene el mensaje de error para un campo
   */
  getErrorMessage(fieldName: string): string {
    const control = this.candidateForm.get(fieldName);
    if (!control || !control.touched) {
      return '';
    }

    if (control.hasError('required')) {
      return 'Este campo es obligatorio';
    }

    if (control.hasError('minlength')) {
      const minLength = control.getError('minlength').requiredLength;
      return `Mínimo ${minLength} caracteres`;
    }

    return '';
  }
}
