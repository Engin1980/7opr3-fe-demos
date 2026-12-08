import { AbstractControl, ValidationErrors } from '@angular/forms';

/** Hodnota musí být celé číslo (prázdná hodnota je věcí validátoru required). */
export function integerValidator(control: AbstractControl): ValidationErrors | null {
  const value = control.value;
  if (value === null || value === undefined || value === '') {
    return null;
  }
  return Number.isInteger(Number(value)) ? null : { integer: true };
}

/** Srozumitelná zpráva k první chybě ovládacího prvku (nebo null, když je v pořádku). */
export function validationMessage(control: AbstractControl, label: string): string | null {
  const errors = control.errors;
  if (!errors) return null;
  if (errors['server']) return String(errors['server']);
  if (errors['required']) return `${label}: povinné pole.`;
  if (errors['integer']) return `${label}: zadejte celé číslo.`;
  if (errors['maxlength']) return `${label}: nejvýše ${errors['maxlength'].requiredLength} znaků.`;
  if (errors['min']) return `${label}: nejméně ${errors['min'].min}.`;
  if (errors['max']) return `${label}: nejvýše ${errors['max'].max}.`;
  return `${label}: neplatná hodnota.`;
}
