import { convertToParamMap } from '@angular/router';
import { describe, expect, it } from 'vitest';
import { DEFAULT_MOVIE_QUERY } from './movie';
import { parseMovieQuery } from './movie-query';

describe('parseMovieQuery', () => {
  it('bez parametrů vrací výchozí hodnoty', () => {
    expect(parseMovieQuery(convertToParamMap({}))).toEqual(DEFAULT_MOVIE_QUERY);
  });

  it('přečte platné parametry z URL', () => {
    expect(
      parseMovieQuery(convertToParamMap({ q: 'matrix', sort: 'rating', dir: 'desc', page: '2', size: '20' })),
    ).toEqual({
      containsPattern: 'matrix',
      sortColumn: 'rating',
      sortDirection: 'desc',
      pageIndex: 2,
      pageSize: 20,
    });
  });

  it('neplatné hodnoty nahradí výchozími', () => {
    expect(
      parseMovieQuery(convertToParamMap({ sort: 'password', dir: 'up', page: '-3', size: '7' })),
    ).toEqual(DEFAULT_MOVIE_QUERY);
  });
});
