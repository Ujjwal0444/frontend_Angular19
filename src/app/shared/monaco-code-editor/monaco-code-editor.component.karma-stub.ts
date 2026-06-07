import {
  ChangeDetectionStrategy,
  Component,
  HostBinding,
  forwardRef,
  input,
  output,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

/**
 * Karma-only stand-in for {@link MonacoCodeEditorComponent} (see `angular.json` test `fileReplacements`).
 * Avoids pulling `monaco-editor` into the Webpack test bundle.
 */
@Component({
  selector: 'app-monaco-code-editor',
  standalone: true,
  template: `
    <textarea
      class="monaco-karma-stub"
      [attr.aria-label]="ariaLabel()"
      [readOnly]="readOnly() || disabled"
      [style.min-height]="minHeight()"
      [value]="value"
      (input)="onInput($event)"
      (keydown.control.enter)="runShortcut.emit(); $event.preventDefault()"
      (keydown.meta.enter)="runShortcut.emit(); $event.preventDefault()"
      (blur)="onTouchedCb()"
    ></textarea>
  `,
  styles: [
    `
      :host {
        display: block;
        width: 100%;
      }
      .monaco-karma-stub {
        box-sizing: border-box;
        width: 100%;
        resize: vertical;
        border-radius: 0.75rem;
        border: 1px solid rgb(63 63 70 / 0.85);
        background: rgb(9 9 11 / 0.85);
        padding: 0.75rem;
        font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
        font-size: 0.875rem;
        line-height: 1.5;
        color: rgb(244 244 245);
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => MonacoCodeEditorComponent),
      multi: true,
    },
  ],
})
export class MonacoCodeEditorComponent implements ControlValueAccessor {
  readonly hostId = input<string>('monaco-source');
  readonly ariaLabel = input<string>('TypeScript source editor');
  readonly minHeight = input<string>('min(22rem, 45vh)');
  readonly readOnly = input(false);
  readonly runShortcut = output<void>();

  @HostBinding('attr.id')
  get idAttr(): string {
    return this.hostId();
  }

  value = '';
  disabled = false;

  private onChange: (v: string) => void = () => {};
  private onTouchedCb: () => void = () => {};

  writeValue(v: string | null): void {
    this.value = v ?? '';
  }

  registerOnChange(fn: (v: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouchedCb = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }

  onInput(e: Event): void {
    const v = (e.target as HTMLTextAreaElement).value;
    this.value = v;
    this.onChange(v);
  }
}
