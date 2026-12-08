package cz.osu.prf.kip.bespringboot.movie;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/movies")
@RequiredArgsConstructor
public class MovieController {

  private final MovieService service;

  /**
   * Seznam filmu s filtrovanim, razenim a strankovanim. Pozn.: parametry maji pomlcky, proto se
   * nepouziva Springovsky Pageable (page/size/sort).
   *
   * @param containsPattern podretezec v nazvu (nepovinne)
   * @param sortColumn id | title | releaseYear | addedAt | addedBy | rating
   * @param sortDirection asc | desc
   * @param pageIndex cislo stranky od 0
   * @param pageSize pocet polozek na strance (1-100)
   */
  @GetMapping
  public PageResponse<MovieResponse> list(
      @RequestParam(name = "contains-pattern", required = false) String containsPattern,
      @RequestParam(name = "sort-column", defaultValue = "title") String sortColumn,
      @RequestParam(name = "sort-direction", defaultValue = "asc") String sortDirection,
      @RequestParam(name = "page-index", defaultValue = "0") int pageIndex,
      @RequestParam(name = "page-size", defaultValue = "10") int pageSize) {
    return service.list(containsPattern, sortColumn, sortDirection, pageIndex, pageSize);
  }

  @GetMapping("/{id}")
  public MovieResponse get(@PathVariable Long id) {
    return service.get(id);
  }

  @PostMapping
  @ResponseStatus(HttpStatus.CREATED)
  public MovieResponse create(
      @Valid @RequestBody MovieRequest request, Authentication authentication) {
    return service.create(request, authentication.getName());
  }

  @PutMapping("/{id}")
  public MovieResponse update(@PathVariable Long id, @Valid @RequestBody MovieRequest request) {
    return service.update(id, request);
  }

  @DeleteMapping("/{id}")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  public void delete(@PathVariable Long id) {
    service.delete(id);
  }
}
