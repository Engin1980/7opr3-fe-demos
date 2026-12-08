import { ComponentFixture } from '@angular/core/testing';

/** Zapíše hodnotu do pole jako uživatel (input událost) a počká na vykreslení. */
export async function typeInto(fixture: ComponentFixture<unknown>, input: HTMLInputElement, value: string) {
  input.value = value;
  input.dispatchEvent(new Event('input'));
  input.dispatchEvent(new Event('blur'));
  await fixture.whenStable();
}

export function el<T extends HTMLElement = HTMLElement>(fixture: ComponentFixture<unknown>, selector: string): T {
  const found = (fixture.nativeElement as HTMLElement).querySelector<T>(selector);
  if (!found) throw new Error(`Prvek ${selector} nenalezen`);
  return found;
}

export function all<T extends HTMLElement = HTMLElement>(fixture: ComponentFixture<unknown>, selector: string): T[] {
  return Array.from((fixture.nativeElement as HTMLElement).querySelectorAll<T>(selector));
}

/** Tlačítko podle přístupného názvu (aria-label nebo text). */
export function button(fixture: ComponentFixture<unknown>, name: string | RegExp): HTMLButtonElement {
  const match = (text: string) => (typeof name === 'string' ? text === name : name.test(text));
  const found = all<HTMLButtonElement>(fixture, 'button').find((b) =>
    match(b.getAttribute('aria-label') ?? b.textContent?.trim() ?? ''),
  );
  if (!found) throw new Error(`Tlačítko ${name} nenalezeno`);
  return found;
}

/** Pole formuláře podle textu popisku (mat-label). */
export function field(fixture: ComponentFixture<unknown>, label: string): HTMLInputElement {
  const formField = all(fixture, 'mat-form-field').find((f) => f.querySelector('mat-label')?.textContent?.trim() === label);
  const input = formField?.querySelector('input');
  if (!input) throw new Error(`Pole ${label} nenalezeno`);
  return input;
}
