package cz.osu.prf.kip.bespringboot.seed;

import cz.osu.prf.kip.bespringboot.config.AppProperties;
import cz.osu.prf.kip.bespringboot.domain.AppUser;
import cz.osu.prf.kip.bespringboot.domain.Movie;
import cz.osu.prf.kip.bespringboot.repository.AppUserRepository;
import cz.osu.prf.kip.bespringboot.repository.MovieRepository;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/** Pri startu naplni in-memory databazi uzivateli a filmy. */
@Component
@RequiredArgsConstructor
public class DummyDataInitializer implements ApplicationRunner {

  private static final String[][] MOVIES = {
    {"The Shawshank Redemption", "1994", "5"},
    {"The Godfather", "1972", "5"},
    {"The Dark Knight", "2008", "5"},
    {"Pulp Fiction", "1994", "5"},
    {"Forrest Gump", "1994", "4"},
    {"Inception", "2010", "5"},
    {"Fight Club", "1999", "4"},
    {"The Matrix", "1999", "5"},
    {"Goodfellas", "1990", "4"},
    {"Interstellar", "2014", "4"},
    {"Se7en", "1995", "4"},
    {"The Silence of the Lambs", "1991", "4"},
    {"Gladiator", "2000", "4"},
    {"Saving Private Ryan", "1998", "4"},
    {"The Green Mile", "1999", "4"},
    {"Parasite", "2019", "5"},
    {"Whiplash", "2014", "4"},
    {"The Prestige", "2006", "4"},
    {"Alien", "1979", "4"},
    {"Blade Runner", "1982", "4"},
    {"Back to the Future", "1985", "4"},
    {"Jurassic Park", "1993", "3"},
    {"Titanic", "1997", "3"},
    {"Avatar", "2009", "3"},
    {"The Lion King", "1994", "4"},
    {"Toy Story", "1995", "4"},
    {"Shrek", "2001", "3"},
    {"Mad Max: Fury Road", "2015", "4"},
    {"Joker", "2019", "3"},
    {"Dune", "2021", "4"},
    {"Cesta do pravěku", "1955", "4"},
    {"Postřižiny", "1980", "4"},
    {"Obecná škola", "1991", "4"},
    {"Pelíšky", "1999", "5"},
    {"Kolja", "1996", "4"},
    {"Vesničko má středisková", "1985", "5"},
    {"Anděl Páně", "2005", "3"},
    {"Tmavomodrý svět", "2001", "3"},
    {"Zátopek", "2021", "2"},
    {"Snowpiercer", "2013", "3"},
  };

  private final AppUserRepository users;
  private final MovieRepository movies;
  private final PasswordEncoder passwordEncoder;
  private final AppProperties props;

  @Override
  @Transactional
  public void run(ApplicationArguments args) {
    // Specialni uzivatel pro prihlasovani - login a heslo z application.properties
    AppUser demo =
        users.save(
            new AppUser(
                props.demoUser().login(), passwordEncoder.encode(props.demoUser().password())));

    // Dalsi dummy uzivatele (jen jako autori filmu, hesla nejsou znama)
    List<AppUser> authors = new ArrayList<>(List.of(demo));
    for (String login : List.of("alice", "bob", "carol")) {
      authors.add(users.save(new AppUser(login, passwordEncoder.encode("not-used-" + login))));
    }

    List<Movie> toSave = new ArrayList<>();
    for (int i = 0; i < MOVIES.length; i++) {
      String[] m = MOVIES[i];
      toSave.add(
          new Movie(
              m[0],
              Integer.parseInt(m[1]),
              LocalDate.now().minusDays(i % 30),
              authors.get(i % authors.size()),
              Integer.parseInt(m[2])));
    }
    movies.saveAll(toSave);
  }
}
