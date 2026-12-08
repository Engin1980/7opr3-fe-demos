import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Movie, MovieInput, MovieQuery, Page } from '../model/movie';

/** Převod parametrů seznamu na názvy parametrů backendu (s pomlčkami); prázdné se vynechají. */
export function toListParams(query: MovieQuery): HttpParams {
  let params = new HttpParams()
    .set('sort-column', query.sortColumn)
    .set('sort-direction', query.sortDirection)
    .set('page-index', query.pageIndex)
    .set('page-size', query.pageSize);
  const pattern = query.containsPattern.trim();
  if (pattern) {
    params = params.set('contains-pattern', pattern);
  }
  return params;
}

/** Přístup k API filmů. Autorizaci a převod chyb řeší interceptory, ne tato služba. */
@Injectable({ providedIn: 'root' })
export class MovieService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/api/movies`;

  list(query: MovieQuery): Observable<Page<Movie>> {
    return this.http.get<Page<Movie>>(this.url, { params: toListParams(query) });
  }

  create(input: MovieInput): Observable<Movie> {
    return this.http.post<Movie>(this.url, input);
  }

  update(id: number, input: MovieInput): Observable<Movie> {
    return this.http.put<Movie>(`${this.url}/${id}`, input);
  }

  remove(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
