import { TestBed, ComponentFixture } from '@angular/core/testing';
import { MatPaginatorIntl } from '@angular/material/paginator';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { NEVER, of, throwError } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { CzechPaginatorIntl } from '../core/czech-paginator-intl';
import { ApiError } from '../model/api-error';
import { Movie } from '../model/movie';
import { all, button, el, field, typeInto } from '../testing/dom';
import { AppLayoutComponent } from './app-layout.component';
import { ConfirmDialogComponent, ConfirmDialogData } from './confirm-dialog.component';
import { LoginFormComponent } from './login-form.component';
import { MovieFormDialogComponent, MovieFormDialogData } from './movie-form-dialog.component';
import { MovieTableComponent } from './movie-table.component';
import { PagerComponent } from './pager.component';
import { SearchBoxComponent } from './search-box.component';

/**
 * Úroveň 2: testy komponent. Soubory *.plain.txt se netestují (jsou jen k prohlížení).
 */
const alien: Movie = { id: 1, title: 'Alien', releaseYear: 1979, addedAt: '2026-01-01', addedByLogin: 'demo', rating: 4 };
const matrix: Movie = { ...alien, id: 2, title: 'The Matrix', releaseYear: 1999, rating: 5 };

describe('MovieFormDialogComponent', () => {
  async function open(movie: Movie | null, save = vi.fn(() => of({}))) {
    const close = vi.fn();
    const data: MovieFormDialogData = { movie, save };
    TestBed.configureTestingModule({
      providers: [
        { provide: MAT_DIALOG_DATA, useValue: data },
        { provide: MatDialogRef, useValue: { close } },
      ],
    });
    const fixture = TestBed.createComponent(MovieFormDialogComponent);
    await fixture.whenStable();
    return { fixture, close, save };
  }

  it('přidání: prázdný formulář s nadpisem "Přidat film"', async () => {
    const { fixture } = await open(null);
    expect(el(fixture, 'h2').textContent).toContain('Přidat film');
    expect(field(fixture, 'Název').value).toBe('');
  });

  it('editace: stejný formulář je předvyplněný a má nadpis "Upravit film"', async () => {
    const { fixture } = await open(alien);
    expect(el(fixture, 'h2').textContent).toContain('Upravit film');
    expect(field(fixture, 'Název').value).toBe('Alien');
    expect(field(fixture, 'Rok vydání').value).toBe('1979');
    expect(field(fixture, 'Hodnocení (0–5)').value).toBe('4');
  });

  it('neplatná data se neodešlou a zobrazí chyby u polí', async () => {
    const { fixture, save } = await open(null);
    await typeInto(fixture, field(fixture, 'Rok vydání'), '');
    button(fixture, 'Uložit').click();
    await fixture.whenStable();

    expect(save).not.toHaveBeenCalled();
    const errors = all(fixture, 'mat-error').map((e) => e.textContent?.trim());
    expect(errors.some((e) => e?.startsWith('Název'))).toBe(true);
    expect(errors.some((e) => e?.startsWith('Rok'))).toBe(true);
  });

  it('platná data se odešlou jako MovieInput a dialog se zavře s true', async () => {
    const { fixture, save, close } = await open(null);
    await typeInto(fixture, field(fixture, 'Název'), '  Dune ');
    await typeInto(fixture, field(fixture, 'Rok vydání'), '2021');
    await typeInto(fixture, field(fixture, 'Hodnocení (0–5)'), '4');
    button(fixture, 'Uložit').click();
    await fixture.whenStable();

    expect(save).toHaveBeenCalledExactlyOnceWith({ title: 'Dune', releaseYear: 2021, rating: 4 });
    expect(close).toHaveBeenCalledWith(true);
  });

  it('chyby polí z backendu se zobrazí u polí a dialog zůstane otevřený', async () => {
    const save = vi.fn(() =>
      throwError(() => new ApiError(400, 'VALIDATION_ERROR', 'Neplatna data', { rating: 'Rating musí být 0-5' })),
    );
    const { fixture, close } = await open(alien, save);
    button(fixture, 'Uložit').click();
    await fixture.whenStable();

    expect(all(fixture, 'mat-error').map((e) => e.textContent?.trim())).toContain('Rating musí být 0-5');
    expect(close).not.toHaveBeenCalled();
    expect(button(fixture, 'Uložit').disabled).toBe(false);
  });

  it('jiná chyba uložení se zobrazí jako obecná hláška', async () => {
    const save = vi.fn(() => throwError(() => new ApiError(500, 'INTERNAL_ERROR', 'Chyba serveru')));
    const { fixture } = await open(alien, save);
    button(fixture, 'Uložit').click();
    await fixture.whenStable();
    expect(el(fixture, '[role=alert]').textContent).toContain('Chyba serveru');
  });

  it('během ukládání nejde odeslat znovu', async () => {
    const save = vi.fn(() => NEVER); // uložení nikdy nedoběhne
    const { fixture } = await open(alien, save);
    button(fixture, 'Uložit').click();
    await fixture.whenStable();
    expect(button(fixture, /Ukládám/).disabled).toBe(true);
  });
});

describe('ConfirmDialogComponent', () => {
  async function open() {
    const data: ConfirmDialogData = {
      title: 'Smazat film',
      message: 'Opravdu?',
      confirmLabel: 'Smazat',
      cancelLabel: 'Zrušit',
    };
    const close = vi.fn();
    TestBed.configureTestingModule({
      providers: [
        { provide: MAT_DIALOG_DATA, useValue: data },
        { provide: MatDialogRef, useValue: { close } },
      ],
    });
    const fixture = TestBed.createComponent(ConfirmDialogComponent);
    await fixture.whenStable();
    return { fixture, close };
  }

  it('smazání proběhne až po potvrzení (zavře se s true)', async () => {
    const { fixture, close } = await open();
    expect(el(fixture, 'h2').textContent).toContain('Smazat film');
    expect(close).not.toHaveBeenCalled();
    button(fixture, 'Smazat').click();
    expect(close).toHaveBeenCalledWith(true);
  });

  it('zrušení se zavře s false', async () => {
    const { fixture, close } = await open();
    button(fixture, 'Zrušit').click();
    expect(close).toHaveBeenCalledWith(false);
  });
});

describe('MovieTableComponent', () => {
  function render(inputs: Record<string, unknown> = {}) {
    const fixture = TestBed.createComponent(MovieTableComponent);
    const base = {
      status: 'ready',
      movies: [alien, matrix],
      sort: { column: 'title', direction: 'asc' },
      refreshing: false,
      ...inputs,
    };
    for (const [name, value] of Object.entries(base)) fixture.componentRef.setInput(name, value);
    return fixture;
  }

  async function renderStable(inputs: Record<string, unknown> = {}) {
    const fixture = render(inputs);
    await fixture.whenStable();
    return fixture;
  }

  it('vykreslí řádky filmů', async () => {
    const fixture = await renderStable();
    const rows = all(fixture, 'tr.mat-mdc-row');
    expect(rows).toHaveLength(2);
    expect(rows[0].textContent).toContain('Alien');
    expect(rows[1].textContent).toContain('The Matrix');
    expect(rows[1].textContent).toContain('5 / 5');
  });

  it('klik na hlavičku sloupce změní řazení', async () => {
    const fixture = await renderStable();
    const emitted: unknown[] = [];
    fixture.componentInstance.sortChange.subscribe((s) => emitted.push(s));

    const header = all(fixture, 'th').find((h) => h.textContent?.includes('Rok'))!;
    header.click();
    await fixture.whenStable();

    expect(emitted).toEqual([{ column: 'releaseYear', direction: 'asc' }]);
  });

  it('tlačítka Upravit a Smazat předají konkrétní film', async () => {
    const fixture = await renderStable();
    const edited: Movie[] = [];
    const removed: Movie[] = [];
    fixture.componentInstance.edit.subscribe((m) => edited.push(m));
    fixture.componentInstance.remove.subscribe((m) => removed.push(m));

    button(fixture, 'Upravit The Matrix').click();
    button(fixture, 'Smazat Alien').click();

    expect(edited).toEqual([matrix]);
    expect(removed).toEqual([alien]);
  });

  it('prázdný seznam zobrazí hlášku', async () => {
    const fixture = await renderStable({ movies: [] });
    expect(fixture.nativeElement.textContent).toContain('Žádné filmy neodpovídají hledání.');
  });

  it('stav načítání', async () => {
    const fixture = await renderStable({ status: 'loading', movies: [] });
    expect(el(fixture, '[role=status]')).toBeTruthy();
    expect(all(fixture, 'table')).toHaveLength(0);
  });

  it('chyba načtení nabídne opakování', async () => {
    const fixture = await renderStable({ status: 'error', movies: [], errorMessage: 'Server je nedostupný' });
    const retried = vi.fn();
    fixture.componentInstance.retry.subscribe(retried);
    expect(fixture.nativeElement.textContent).toContain('Server je nedostupný');
    button(fixture, 'Zkusit znovu').click();
    expect(retried).toHaveBeenCalledOnce();
  });
});

/** MatPaginator zakazuje tlačítka přes aria-disabled (disabledInteractive). */
const isDisabled = (b: HTMLButtonElement) => b.disabled || b.getAttribute('aria-disabled') === 'true';

describe('PagerComponent', () => {
  async function render(pageIndex: number, totalItems = 40) {
    TestBed.configureTestingModule({ providers: [{ provide: MatPaginatorIntl, useClass: CzechPaginatorIntl }] });
    const fixture = TestBed.createComponent(PagerComponent);
    fixture.componentRef.setInput('pageIndex', pageIndex);
    fixture.componentRef.setInput('pageSize', 10);
    fixture.componentRef.setInput('totalItems', totalItems);
    fixture.componentRef.setInput('pageSizeOptions', [5, 10, 20]);
    await fixture.whenStable();
    return fixture;
  }

  it('Další posune na následující stránku (číslováno od 0)', async () => {
    const fixture = await render(1);
    const pages: number[] = [];
    fixture.componentInstance.pageChange.subscribe((p) => pages.push(p));
    button(fixture, 'Další').click();
    expect(pages).toEqual([2]);
  });

  it('Předchozí posune na předchozí stránku', async () => {
    const fixture = await render(1);
    const pages: number[] = [];
    fixture.componentInstance.pageChange.subscribe((p) => pages.push(p));
    button(fixture, 'Předchozí').click();
    expect(pages).toEqual([0]);
  });

  it('na první stránce nejde zpět', async () => {
    const fixture = await render(0);
    expect(isDisabled(button(fixture, 'Předchozí'))).toBe(true);
    expect(isDisabled(button(fixture, 'Další'))).toBe(false);
  });

  it('na poslední stránce nejde dopředu', async () => {
    const fixture = await render(3);
    expect(isDisabled(button(fixture, 'Další'))).toBe(true);
    expect(isDisabled(button(fixture, 'Předchozí'))).toBe(false);
  });

  it('zobrazí rozsah položek', async () => {
    const fixture = await render(1);
    expect(fixture.nativeElement.textContent).toContain('11–20 z 40');
  });
});

describe('LoginFormComponent', () => {
  function render(inputs: Record<string, unknown> = {}) {
    const fixture = TestBed.createComponent(LoginFormComponent);
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    return fixture;
  }

  it('prázdný formulář se neodešle a ukáže chyby', async () => {
    const fixture = render();
    const submitted = vi.fn();
    fixture.componentInstance.submitted.subscribe(submitted);
    await fixture.whenStable();

    button(fixture, 'Přihlásit').click();
    await fixture.whenStable();

    expect(submitted).not.toHaveBeenCalled();
    expect(fixture.nativeElement.textContent).toContain('Zadejte login.');
    expect(fixture.nativeElement.textContent).toContain('Zadejte heslo.');
  });

  it('odešle login a heslo', async () => {
    const fixture = render();
    const submitted = vi.fn();
    fixture.componentInstance.submitted.subscribe(submitted);
    await fixture.whenStable();

    await typeInto(fixture, field(fixture, 'Login'), 'demo');
    await typeInto(fixture, field(fixture, 'Heslo'), 'tajne');
    button(fixture, 'Přihlásit').click();

    expect(submitted).toHaveBeenCalledWith({ login: 'demo', password: 'tajne' });
  });

  it('zobrazí chybu přihlášení a při odesílání zakáže tlačítko', async () => {
    const fixture = render({ error: 'Neplatný login nebo heslo', submitting: true });
    await fixture.whenStable();
    expect(el(fixture, '[role=alert]').textContent).toContain('Neplatný login nebo heslo');
    expect(button(fixture, /Přihlašuji/).disabled).toBe(true);
  });
});

describe('SearchBoxComponent a AppLayoutComponent', () => {
  it('SearchBox hlásí změny textu přes model()', async () => {
    const fixture = TestBed.createComponent(SearchBoxComponent);
    fixture.componentRef.setInput('label', 'Hledat v názvu');
    await fixture.whenStable();
    const changes: string[] = [];
    fixture.componentInstance.value.subscribe((v) => changes.push(v));

    await typeInto(fixture, field(fixture, 'Hledat v názvu'), 'a');

    expect(changes).toEqual(['a']);
  });

  it('Layout zobrazí uživatele a odhlášení nahlásí výstupem', async () => {
    const fixture: ComponentFixture<AppLayoutComponent> = TestBed.createComponent(AppLayoutComponent);
    fixture.componentRef.setInput('title', 'Filmy');
    fixture.componentRef.setInput('userLogin', 'demo');
    const logout = vi.fn();
    fixture.componentInstance.logout.subscribe(logout);
    await fixture.whenStable();

    expect(fixture.nativeElement.textContent).toContain('Přihlášen: demo');
    button(fixture, 'Odhlásit').click();
    expect(logout).toHaveBeenCalledOnce();
  });

  it('Layout bez uživatele nemá tlačítko odhlášení', async () => {
    const fixture = TestBed.createComponent(AppLayoutComponent);
    fixture.componentRef.setInput('title', 'Filmy');
    await fixture.whenStable();
    expect(all(fixture, 'button')).toHaveLength(0);
  });
});
