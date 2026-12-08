package cz.osu.prf.kip.bespringboot.movie;

import cz.osu.prf.kip.bespringboot.domain.Movie;
import java.time.LocalDate;

public record MovieResponse(
    Long id, String title, int releaseYear, LocalDate addedAt, String addedByLogin, int rating) {

  public static MovieResponse from(Movie m) {
    return new MovieResponse(
        m.getId(),
        m.getTitle(),
        m.getReleaseYear(),
        m.getAddedAt(),
        m.getAddedBy().getLogin(),
        m.getRating());
  }
}
