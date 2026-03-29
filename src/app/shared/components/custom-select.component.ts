import { Component, Input, Output, EventEmitter, forwardRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

export interface SelectOption {
  value: string;
  label: string;
}

@Component({
  selector: 'app-custom-select',
  standalone: true,
  imports: [CommonModule],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => CustomSelectComponent),
      multi: true
    }
  ],
  template: `
    <div class="relative inline-block w-full">
      <!-- Trigger -->
      <button
        type="button"
        (click)="toggleDropdown()"
        class="w-full px-3 py-3 text-left border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 flex items-center justify-between"
        [attr.aria-expanded]="isOpen"
        aria-haspopup="listbox"
        [disabled]="disabled"
      >
        <span [class]="selectedLabel ? 'text-gray-900' : 'text-gray-400'">
          {{ selectedLabel || placeholder }}
        </span>
        <svg class="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
        </svg>
      </button>

      <!-- Dropdown Panel -->
      @if (isOpen) {
        <div 
          class="absolute z-50 left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto min-w-[180px] w-max"
          role="listbox"
        >
          @for (option of options; track option.value) {
            <button
              type="button"
              (click)="selectOption(option)"
              class="w-full px-4 py-3 text-left hover:bg-gray-50 focus:outline-none focus:bg-gray-100 transition-colors whitespace-nowrap"
              [class.bg-primary-50]="option.value === value"
              [class.text-primary-700]="option.value === value"
              role="option"
              [attr.aria-selected]="option.value === value"
            >
              {{ option.label }}
            </button>
          }
        </div>
      }
    </div>
  `
})
export class CustomSelectComponent implements ControlValueAccessor {
  @Input() options: SelectOption[] = [];
  @Input() placeholder: string = 'Seleccionar...';
  @Input() disabled: boolean = false;
  @Output() selectionChange = new EventEmitter<string>();
  
  value: string = '';
  isOpen: boolean = false;
  
  private onChange: (value: string) => void = () => {};
  private onTouched: () => void = () => {};

  get selectedLabel(): string {
    const option = this.options.find(o => o.value === this.value);
    return option?.label || '';
  }

  toggleDropdown(): void {
    if (this.disabled) return;
    this.isOpen = !this.isOpen;
  }

  selectOption(option: SelectOption): void {
    this.value = option.value;
    this.onChange(option.value);
    this.selectionChange.emit(option.value);
    this.isOpen = false;
    this.onTouched();
  }

  // ControlValueAccessor implementation
  writeValue(value: string): void {
    this.value = value || '';
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }
}
