import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { describe, expect, it } from 'vitest';
import { button, el } from '../testing/dom';
import { CounterPageComponent } from './counter-page.component';

describe('CounterPageComponent', () => {
  it('tlačítko zvyšuje číslo o jedna', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(CounterPageComponent);
    await fixture.whenStable();
    expect(el(fixture, '[data-testid=counter-value]').textContent).toBe('0');

    button(fixture, 'Zvýšit o 1').click();
    button(fixture, 'Zvýšit o 1').click();
    await fixture.whenStable();

    expect(el(fixture, '[data-testid=counter-value]').textContent).toBe('2');
  });
});
