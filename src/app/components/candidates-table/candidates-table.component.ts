import {
  Component,
  inject,
  ViewChild,
  AfterViewInit,
  ChangeDetectionStrategy,
  computed,
  effect,
  ChangeDetectorRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';
import { CandidateService } from '../../services/candidate.service';
import { Candidate } from '../../models/candidate.model';

/**
 * Componente de tabla de candidatos
 * Implementa paginación, ordenamiento y usa OnPush para rendimiento óptimo
 */
@Component({
  selector: 'app-candidates-table',
  imports: [
    CommonModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatTooltipModule,
  ],
  templateUrl: './candidates-table.component.html',
  styleUrl: './candidates-table.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CandidatesTableComponent implements AfterViewInit {
  private readonly candidateService = inject(CandidateService);
  private readonly cdr = inject(ChangeDetectorRef);

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  readonly dataSource = new MatTableDataSource<Candidate>([]);
  readonly displayedColumns: string[] = [
    'name',
    'surname',
    'seniority',
    'years',
    'availability',
    'actions',
  ];

  // Computed signal para obtener los candidatos
  readonly candidates = this.candidateService.candidates;
  readonly candidatesCount = computed(() => this.candidates().length);

  constructor() {
    // Effect para actualizar la tabla cuando cambien los candidatos
    effect(() => {
      const candidates = this.candidates();
      this.dataSource.data = candidates;

      // Si el paginador ya está inicializado, reconectarlo
      if (this.paginator) {
        this.dataSource.paginator = this.paginator;
        // Volver a la primera página cuando cambien los datos
        this.paginator.firstPage();
      }

      // Si el sort ya está inicializado, reconectarlo
      if (this.sort) {
        this.dataSource.sort = this.sort;
      }

      // Forzar la detección de cambios debido a OnPush
      if (this.paginator || this.sort) {
        this.cdr.markForCheck();
      }
    });
  }

  ngAfterViewInit(): void {
    // Configurar el ordenamiento personalizado primero
    this.dataSource.sortingDataAccessor = (item: Candidate, property: string) => {
      switch (property) {
        case 'name':
          return item.name.toLowerCase();
        case 'surname':
          return item.surname.toLowerCase();
        case 'seniority':
          return item.seniority;
        case 'years':
          return item.years;
        case 'availability':
          return item.availability ? 1 : 0;
        default:
          return '';
      }
    };

    // Asignar paginator y sort
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;

    // Forzar la detección de cambios para actualizar el paginador con los datos actuales
    this.cdr.detectChanges();
  }

  /**
   * Formatea la disponibilidad para mostrar
   */
  formatAvailability(availability: boolean): string {
    return availability ? 'Sí' : 'No';
  }

  /**
   * Obtiene la clase CSS para el chip de seniority
   */
  getSeniorityClass(seniority: 'junior' | 'senior'): string {
    return seniority === 'senior' ? 'seniority-senior' : 'seniority-junior';
  }

  /**
   * Obtiene el icono para la disponibilidad
   */
  getAvailabilityIcon(availability: boolean): string {
    return availability ? 'check_circle' : 'cancel';
  }

  /**
   * Obtiene la clase CSS para el icono de disponibilidad
   */
  getAvailabilityClass(availability: boolean): string {
    return availability ? 'available' : 'not-available';
  }

  /**
   * Elimina un candidato
   */
  async deleteCandidate(candidate: Candidate): Promise<void> {
    if (!candidate.id) return;

    if (confirm(`¿Estás seguro de eliminar a ${candidate.name} ${candidate.surname}?`)) {
      try {
        await this.candidateService.deleteCandidate(candidate.id);
      } catch (error) {
        console.error('Error eliminando candidato:', error);
      }
    }
  }

  /**
   * Limpia todos los candidatos
   */
  async clearAllCandidates(): Promise<void> {
    if (
      confirm(
        '¿Estás seguro de eliminar TODOS los candidatos? Esta acción no se puede deshacer.'
      )
    ) {
      try {
        await this.candidateService.clearAllCandidates();
      } catch (error) {
        console.error('Error limpiando candidatos:', error);
      }
    }
  }

  /**
   * Recarga los candidatos
   */
  async reloadCandidates(): Promise<void> {
    try {
      await this.candidateService.reloadCandidates();
    } catch (error) {
      console.error('Error recargando candidatos:', error);
    }
  }
}
