import { Injectable } from '@angular/core';
import { delay, Observable, of } from 'rxjs';
import type { CodeReviewSections } from './code-review-sections.model';

@Injectable({
  providedIn: 'root',
})
export class CodeReviewService {
  /**
   * Simulates an AI code review. Replace with an HTTP call to your API.
   */
  review(source: string): Observable<CodeReviewSections> {
    const trimmed = source.trim();
    const body = trimmed.length
      ? this.buildMockReview(trimmed)
      : this.emptyPromptSections();

    return of(body).pipe(delay(1400));
  }

  private emptyPromptSections(): CodeReviewSections {
    return {
      overview: ['Paste source code in the editor, then run the review again.'],
      bugs: [],
      performance: [],
      security: [],
      cleanCode: [],
      recommendations: ['Add a snippet or full file to unlock section-by-section feedback.'],
    };
  }

  private buildMockReview(source: string): CodeReviewSections {
    const lines = source.split(/\r?\n/).length;
    const hasTodo = /\bTODO\b/i.test(source);
    const hasAny = /\bany\b/.test(source);
    const hasConsole = /console\.(log|debug|info)/.test(source);
    const hasEval = /\beval\s*\(/.test(source);
    const hasInnerHtml = /\.innerHTML\s*=/.test(source);

    const overview: string[] = [
      `${lines} line(s) reviewed; overall flow is easy to follow.`,
      'Positive signal: indentation and blocks are consistent, which aids scanning during review.',
    ];

    const bugs: string[] = [];
    if (hasTodo) {
      bugs.push(
        'TODO markers often track missing branches; confirm error paths and edge cases are implemented before release.'
      );
    }
    if (/\/\s*0\b/.test(source)) {
      bugs.push('Possible division-by-zero; guard denominators or assert invariants.');
    }
    if (bugs.length === 0) {
      bugs.push('No obvious defect patterns detected in this pass (heuristic scan only).');
    }

    const performance: string[] = [
      'Prefer measuring real bottlenecks (DevTools, traces) over speculative micro-optimizations.',
    ];
    if (/for\s*\([^)]*\)[\s\S]*for\s*\(/.test(source)) {
      performance.push('Nested loops detected; validate algorithmic complexity against expected data sizes.');
    }

    const security: string[] = [
      'Treat all external input as untrusted; validate on the server and encode on output.',
      'Keep dependencies patched and review supply-chain alerts in CI.',
    ];
    if (hasEval) {
      security.push('`eval` dramatically increases injection risk; remove or replace with safer parsing.');
    }
    if (hasInnerHtml) {
      security.push('Direct `innerHTML` assignment can introduce XSS; prefer text nodes, sanitization, or framework bindings.');
    }

    const cleanCode: string[] = [
      'Keep functions focused; if a block needs a comment to explain "what", extract a named helper.',
    ];
    if (hasAny) {
      cleanCode.push('Replace `any` with explicit types or `unknown` plus narrowing to preserve intent.');
    }
    if (hasConsole) {
      cleanCode.push('Replace ad-hoc `console.*` with a leveled logger and strip noisy logs from production paths.');
    }

    const recommendations: string[] = [
      'Add automated tests around critical branches and regressions you touch in this area.',
      'Run the formatter/linter on save and enforce the same rules in CI for consistent reviews.',
    ];
    if (hasTodo) {
      recommendations.push('Convert TODOs into tracked tickets with owners and acceptance criteria.');
    }

    return {
      overview,
      bugs,
      performance,
      security,
      cleanCode,
      recommendations,
    };
  }
}
