package cz.osu.prf.kip.bespringboot.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/** Uzivatel aplikace. Tabulka se jmenuje app_user, protoze "user" je v SQL rezervovane slovo. */
@Entity
@Table(name = "app_user")
@Getter
@Setter
@NoArgsConstructor
public class AppUser {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @Column(nullable = false, unique = true)
  private String login;

  @Column(nullable = false)
  private String passwordHash;

  public AppUser(String login, String passwordHash) {
    this.login = login;
    this.passwordHash = passwordHash;
  }
}
