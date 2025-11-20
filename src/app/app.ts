import { Component, ChangeDetectionStrategy } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CandidateFormComponent } from './components/candidate-form/candidate-form.component';
import { CandidatesTableComponent } from './components/candidates-table/candidates-table.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, CandidateFormComponent, CandidatesTableComponent],
  templateUrl: './app.html',
  styleUrl: './app.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  protected readonly title = 'Digital Platform - Gestión de Candidatos';
}
