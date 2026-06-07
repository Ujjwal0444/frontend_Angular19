import {
  AfterViewInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  HostBinding,
  effect,
  forwardRef,
  inject,
  input,
  NgZone,
  OnDestroy,
  output,
  viewChild,
} from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { ensureMonacoWorkers } from './monaco-environment';

@Component({
  selector: 'app-monaco-code-editor',
  standalone: true,
  templateUrl: './monaco-code-editor.component.html',
  styleUrl: './monaco-code-editor.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => MonacoCodeEditorComponent),
      multi: true,
    },
  ],
})
export class MonacoCodeEditorComponent
  implements AfterViewInit, OnDestroy, ControlValueAccessor
{
  private readonly document = inject(DOCUMENT);
  private readonly ngZone = inject(NgZone);
  private readonly cdr = inject(ChangeDetectorRef);

  readonly container = viewChild.required<ElementRef<HTMLDivElement>>('container');

  /** Bound to host for label association (`for` / `aria-labelledby`). */
  readonly hostId = input<string>('monaco-source');

  /** Shown when the host has no external label. */
  readonly ariaLabel = input<string>('TypeScript source editor');

  /** CSS value for minimum height (e.g. `min(24rem, 50vh)`). */
  readonly minHeight = input<string>('min(22rem, 45vh)');

  readonly readOnly = input(false);

  /** Fires when the user presses Ctrl/Cmd+Enter inside the editor. */
  readonly runShortcut = output<void>();

  @HostBinding('attr.id')
  get idAttr(): string {
    return this.hostId();
  }

  private editor: import('monaco-editor').editor.IStandaloneCodeEditor | null = null;
  private resizeObserver: ResizeObserver | null = null;
  private pendingValue: string | null = null;
  private destroyed = false;
  private updatingFromWrite = false;

  private onChange: (value: string) => void = () => {};
  private onTouched: () => void = () => {};
  private disabled = false;

  constructor() {
    effect(() => {
      const ro = this.readOnly();
      this.editor?.updateOptions({ readOnly: this.disabled || ro });
      this.cdr.markForCheck();
    });
  }

  ngAfterViewInit(): void {
    void this.bootstrapEditor();
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.teardownEditor();
  }

  writeValue(value: string | null): void {
    const next = value ?? '';
    this.pendingValue = next;
    if (!this.editor) {
      return;
    }
    this.updatingFromWrite = true;
    try {
      if (this.editor.getValue() !== next) {
        this.editor.setValue(next);
      }
    } finally {
      this.updatingFromWrite = false;
    }
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
    this.editor?.updateOptions({ readOnly: isDisabled || this.readOnly() });
    this.cdr.markForCheck();
  }

  private async bootstrapEditor(): Promise<void> {
    const el = this.container().nativeElement;
    ensureMonacoWorkers(this.document);

    const monaco = await import('monaco-editor');
    if (this.destroyed) {
      return;
    }

    const initial = this.pendingValue ?? '';

    this.ngZone.runOutsideAngular(() => {
      this.editor = monaco.editor.create(el, {
        value: initial,
        language: 'typescript',
        theme: 'vs-dark',
        readOnly: this.disabled || this.readOnly(),
        automaticLayout: true,
        minimap: { enabled: true },
        fontSize: 14,
        lineNumbers: 'on',
        scrollBeyondLastLine: false,
        wordWrap: 'on',
        tabSize: 2,
        insertSpaces: true,
        renderWhitespace: 'selection',
        smoothScrolling: true,
        padding: { top: 8, bottom: 8 },
      });

      this.editor.onDidChangeModelContent(() => {
        if (this.updatingFromWrite) {
          return;
        }
        const value = this.editor?.getValue() ?? '';
        this.ngZone.run(() => {
          this.onChange(value);
          this.cdr.markForCheck();
        });
      });

      this.editor.onDidBlurEditorText(() => {
        this.ngZone.run(() => {
          this.onTouched();
          this.cdr.markForCheck();
        });
      });

      this.editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => {
        this.ngZone.run(() => this.runShortcut.emit());
      });
    });

    this.bindResizeObserver(el);
    this.cdr.markForCheck();
  }

  private bindResizeObserver(target: HTMLElement): void {
    this.resizeObserver?.disconnect();
    this.resizeObserver = new ResizeObserver(() => {
      if (!this.editor) {
        return;
      }
      this.ngZone.runOutsideAngular(() => this.editor?.layout());
    });
    this.resizeObserver.observe(target);
  }

  private teardownEditor(): void {
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;

    if (this.editor) {
      this.ngZone.runOutsideAngular(() => {
        this.editor?.dispose();
      });
      this.editor = null;
    }
  }
}
