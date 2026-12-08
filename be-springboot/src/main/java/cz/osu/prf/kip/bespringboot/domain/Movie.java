package cz.osu.prf.kip.bespringboot.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.time.LocalDate;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/** Film. Sloupec s rokem se jmenuje releaseYear, protoze "year" je v H2 rezervovane slovo. */
@Entity
@Table(name = "movie")
@Getter
@Setter
@NoArgsConstructor
public class Movie {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @Column(nullable = false)
  private String title;

  @Column(name = "release_year", nullable = false)
  private int releaseYear;

  /** Datum pridani filmu do systemu. */
  @Column(nullable = false)
  private LocalDate addedAt;

  /** Kdo film do systemu pridal. */
  @ManyToOne(fetch = FetchType.LAZY, optional = false)
  @JoinColumn(name = "added_by_id")
  private AppUser addedBy;

  /** Hodnoceni 0-5. */
  @Column(nullable = false)
  private int rating;

  public Movie(String title, int releaseYear, LocalDate addedAt, AppUser addedBy, int rating) {
    this.title = title;
    this.releaseYear = releaseYear;
    this.addedAt = addedAt;
    this.addedBy = addedBy;
    this.rating = rating;
  }
}
