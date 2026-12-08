import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { environment } from '../../environments/environment';
import { DEFAULT_MOVIE_QUERY } from '../model/movie';
import { MovieService, toListParams } from './movie.service';

const url = `${environment.apiUrl}/api/movies`;

describe('toListParams', () => {
  it('použije názvy parametrů backendu (s pomlčkami)', () => {
    const params = toListParams({
      containsPattern: ' matrix ',
      sortColumn: 'rating',
      sortDirection: 'desc',
      pageIndex: 2,
      pageSize: 20,
    });
    expect(params.get('contains-pattern')).toBe('matrix');
    expect(params.get('sort-column')).toBe('rating');
    expect(params.get('sort-direction')).toBe('desc');
    expect(params.get('page-index')).toBe('2');
    expect(params.get('page-size')).toBe('20');
  });

  it('prázdné hledání se neposílá', () => {
    expect(toListParams(DEFAULT_MOVIE_QUERY).has('contains-pattern')).toBe(false);
  });
});

describe('MovieService', () => {
  let service: MovieService;
  let backend: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(MovieService);
    backend = TestBed.inject(HttpTestingController);
  });

  it('list pošle parametry v URL a vrátí stránku', () => {
    let result: unknown;
    service.list({ ...DEFAULT_MOVIE_QUERY, containsPattern: 'the', pageIndex: 1 }).subscribe((p) => (result = p));

    const req = backend.expectOne((r) => r.url === url);
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('contains-pattern')).toBe('the');
    expect(req.request.params.get('page-index')).toBe('1');
    req.flush({ items: [], pageIndex: 1, pageSize: 10, totalItems: 0, totalPages: 0 });
    expect(result).toMatchObject({ pageIndex: 1 });
  });

  it('create volá POST, update PUT a remove DELETE', () => {
    const input = { title: 'Alien', releaseYear: 1979, rating: 4 };

    service.create(input).subscribe();
    const post = backend.expectOne(url);
    expect(post.request.method).toBe('POST');
    expect(post.request.body).toEqual(input);
    post.flush({});

    service.update(5, input).subscribe();
    const put = backend.expectOne(`${url}/5`);
    expect(put.request.method).toBe('PUT');
    put.flush({});

    service.remove(5).subscribe();
    const del = backend.expectOne(`${url}/5`);
    expect(del.request.method).toBe('DELETE');
    del.flush(null);
    backend.verify();
  });
});
