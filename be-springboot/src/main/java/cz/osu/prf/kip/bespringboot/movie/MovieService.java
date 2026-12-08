package cz.osu.prf.kip.bespringboot.movie;

import cz.osu.prf.kip.bespringboot.api.ApiException;
import cz.osu.prf.kip.bespringboot.domain.Movie;
import cz.osu.prf.kip.bespringboot.repository.AppUserRepository;
import cz.osu.prf.kip.bespringboot.repository.MovieRepository;
import java.time.LocalDate;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class MovieService {

  static final int MAX_PAGE_SIZE = 100;

  /** Povolene hodnoty sort-column (klic z API -> vlastnost entity). */
  private static final Map<String, String> SORT_COLUMNS =
      Map.of(
          "id", "id",
          "title", "title",
          "releaseYear", "releaseYear",
          "addedAt", "addedAt",
          "addedBy", "addedBy.login",
          "rating", "rating");

  private final MovieRepository movies;
  private final AppUserRepository users;

  @Transactional(readOnly = true)
  public PageResponse<MovieResponse> list(
      String containsPattern,
      String sortColumn,
      String sortDirection,
      int pageIndex,
      int pageSize) {
    if (pageIndex < 0) {
      throw ApiException.badRequest("page-index musi byt >= 0");
    }
    if (pageSize < 1 || pageSize > MAX_PAGE_SIZE) {
      throw ApiException.badRequest("page-size musi byt v rozsahu 1 az " + MAX_PAGE_SIZE);
    }
    String property = SORT_COLUMNS.get(sortColumn);
    if (property == null) {
      throw ApiException.badRequest(
          "Nepovoleny sort-column '" + sortColumn + "', povolene: " + SORT_COLUMNS.keySet());
    }
    Sort.Direction direction =
        switch (sortDirection.toLowerCase()) {
          case "asc" -> Sort.Direction.ASC;
          case "desc" -> Sort.Direction.DESC;
          default -> throw ApiException.badRequest("sort-direction musi byt asc nebo desc");
        };
    // druhotne razeni podle id zajisti stabilni poradi pri shodnych hodnotach (kvuli strankovani)
    Sort sort = Sort.by(direction, property).and(Sort.by(Sort.Direction.ASC, "id"));

    return PageResponse.from(
        movies
            .findAll(titleContains(containsPattern), PageRequest.of(pageIndex, pageSize, sort))
            .map(MovieResponse::from));
  }

  @Transactional(readOnly = true)
  public MovieResponse get(Long id) {
    return MovieResponse.from(find(id));
  }

  public MovieResponse create(MovieRequest request, String loginOfCreator) {
    var creator =
        users
            .findByLogin(loginOfCreator)
            .orElseThrow(() -> ApiException.badRequest("Neznamy uzivatel " + loginOfCreator));
    Movie movie =
        new Movie(
            request.title().trim(),
            request.releaseYear(),
            LocalDate.now(),
            creator,
            request.rating());
    return MovieResponse.from(movies.save(movie));
  }

  public MovieResponse update(Long id, MovieRequest request) {
    Movie movie = find(id);
    movie.setTitle(request.title().trim());
    movie.setReleaseYear(request.releaseYear());
    movie.setRating(request.rating());
    return MovieResponse.from(movie);
  }

  public void delete(Long id) {
    movies.delete(find(id));
  }

  private Movie find(Long id) {
    return movies.findById(id).orElseThrow(() -> ApiException.notFound("Film " + id + " neexistuje"));
  }

  /** Podretezec v nazvu bez ohledu na velikost pismen; % a _ z vstupu se berou doslova. */
  private static Specification<Movie> titleContains(String pattern) {
    if (pattern == null || pattern.isBlank()) {
      return Specification.unrestricted();
    }
    String escaped =
        pattern.trim().toLowerCase().replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_");
    return (root, query, cb) -> cb.like(cb.lower(root.get("title")), "%" + escaped + "%", '\\');
  }
}
