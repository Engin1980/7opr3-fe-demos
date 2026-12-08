package cz.osu.prf.kip.bespringboot.seed;

import static org.assertj.core.api.Assertions.assertThat;

import cz.osu.prf.kip.bespringboot.repository.AppUserRepository;
import cz.osu.prf.kip.bespringboot.repository.MovieRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.crypto.password.PasswordEncoder;

@SpringBootTest
class DummyDataInitializerTests {

  @Autowired AppUserRepository users;
  @Autowired MovieRepository movies;
  @Autowired PasswordEncoder encoder;

  @Test
  void seedsDemoUserWithHashedPasswordAndMovies() {
    var demo = users.findByLogin("demo").orElseThrow();
    assertThat(demo.getPasswordHash()).isNotEqualTo("demo");
    assertThat(encoder.matches("demo", demo.getPasswordHash())).isTrue();
    assertThat(movies.count()).isGreaterThan(20);
  }
}
