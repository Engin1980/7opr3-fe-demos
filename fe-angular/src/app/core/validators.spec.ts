import { FormControl, Validators } from '@angular/forms';
import { describe, expect, it } from 'vitest';
import { integerValidator, validationMessage } from './validators';

describe('integerValidator', () => {
  it('celé číslo a prázdná hodnota jsou v pořádku', () => {
    expect(integerValidator(new FormControl(5))).toBeNull();
    expect(integerValidator(new FormControl(null))).toBeNull();
  });

  it('necelé číslo je chyba', () => {
    expect(integerValidator(new FormControl(2.5))).toEqual({ integer: true });
  });
});

describe('validationMessage', () => {
  it('vrací zprávu k první chybě', () => {
    expect(validationMessage(new FormControl('', Validators.required), 'Název')).toContain('povinné');
    expect(validationMessage(new FormControl(9, Validators.max(5)), 'Hodnocení')).toContain('nejvýše 5');
  });

  it('chyba ze serveru má přednost', () => {
    const control = new FormControl('x');
    control.setErrors({ server: 'Zpráva ze serveru' });
    expect(validationMessage(control, 'Název')).toBe('Zpráva ze serveru');
  });

  it('platný prvek nemá zprávu', () => {
    expect(validationMessage(new FormControl('ok', Validators.required), 'Název')).toBeNull();
  });
});
