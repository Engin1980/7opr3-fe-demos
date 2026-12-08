package cz.osu.prf.kip.bespringboot.repository;

import static org.assertj.core.api.Assertions.assertThat;

import cz.osu.prf.kip.bespringboot.domain.AppUser;
import cz.osu.prf.kip.bespringboot.domain.Movie;
import java.time.LocalDate;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;

@DataJpaTest
class RepositoryTests {

  @Autowired AppUserRepository users;
  @Autowired MovieRepository movies;

  @Test
  void savesAndLoadsMovieWithAuthor() {
    AppUser user = users.save(new AppUser("tester", "hash"));
    Movie saved = movies.save(new Movie("Matrix", 1999, LocalDate.now(), user, 5));

    assertThat(movies.findById(saved.getId())).isPresent();
    assertThat(users.findByLogin("tester")).isPresent();
    assertThat(users.findByLogin("nobody")).isEmpty();
  }
}
