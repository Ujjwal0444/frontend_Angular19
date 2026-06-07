import { NgClass } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import type { CodeReviewSections } from './code-review-sections.model';
import { CodeReviewService } from './code-review.service';
import { MonacoCodeEditorComponent } from './shared/monaco-code-editor/monaco-code-editor.component';

@Component({
  selector: 'app-root',
  imports: [FormsModule, NgClass, MonacoCodeEditorComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent {
  private readonly reviewService = inject(CodeReviewService);

  readonly sourceCode = signal('');
  readonly reviewSections = signal<CodeReviewSections | null>(null);
  readonly isLoading = signal(false);
  readonly errorMessage = signal<string | null>(null);

  readonly sectionCards: { id: keyof CodeReviewSections; title: string }[] = [
    { id: 'overview', title: 'Overview' },
    { id: 'bugs', title: 'Bugs' },
    { id: 'performance', title: 'Performance' },
    { id: 'security', title: 'Security' },
    { id: 'cleanCode', title: 'Clean Code' },
    { id: 'recommendations', title: 'Recommendations' },
  ];

  onReview(): void {
    if (this.isLoading()) {
      return;
    }

    this.errorMessage.set(null);
    this.isLoading.set(true);
    this.reviewSections.set(null);

    this.reviewService
      .review(this.sourceCode())
      .pipe(finalize(() => this.isLoading.set(false)))
      .subscribe({
        next: (sections) => this.reviewSections.set(sections),
        error: () =>
          this.errorMessage.set(
            'The review could not be completed. Check your connection and try again.'
          ),
      });
  }
}
