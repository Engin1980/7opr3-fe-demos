package cz.osu.prf.kip.bespringboot.api;

import cz.osu.prf.kip.bespringboot.config.AppProperties;
import cz.osu.prf.kip.bespringboot.repository.AppUserRepository;
import cz.osu.prf.kip.bespringboot.security.JwtService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import java.time.Duration;
import java.time.Instant;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

  private final AppUserRepository users;
  private final PasswordEncoder passwordEncoder;
  private final JwtService jwtService;
  private final AppProperties props;

  public record LoginRequest(@NotBlank String login, @NotBlank String password) {}

  public record LoginResponse(String login, Instant expiresAt) {}

  /** Overi login a heslo, vydá JWT a nastavi ho do cookie (cte ho frontend, proto neni HttpOnly). */
  @PostMapping("/login")
  public ResponseEntity<LoginResponse> login(@Valid @RequestBody LoginRequest request) {
    var user =
        users
            .findByLogin(request.login())
            .filter(u -> passwordEncoder.matches(request.password(), u.getPasswordHash()))
            .orElseThrow(() -> new BadCredentialsException("Neplatny login nebo heslo"));

    JwtService.IssuedToken token = jwtService.issue(user.getLogin());
    return ResponseEntity.ok()
        .header(HttpHeaders.SET_COOKIE, cookie(token.value(), props.jwt().expiration()).toString())
        .body(new LoginResponse(user.getLogin(), token.expiresAt()));
  }

  /** Odhlaseni = smazani cookie (JWT je bezstavovy, server si nic nepamatuje). */
  @PostMapping("/logout")
  public ResponseEntity<Void> logout() {
    return ResponseEntity.noContent()
        .header(HttpHeaders.SET_COOKIE, cookie("", Duration.ZERO).toString())
        .build();
  }

  /**
   * Path=/ aby cookie videl frontend na jakekoli ceste, bez Domain (host-only), SameSite=Lax, bez
   * HttpOnly (frontend musi JWT precist) a bez Secure (demo bezi na http://localhost).
   */
  private ResponseCookie cookie(String value, Duration maxAge) {
    return ResponseCookie.from(props.jwt().cookieName(), value)
        .path("/")
        .httpOnly(false)
        .secure(false)
        .sameSite("Lax")
        .maxAge(maxAge)
        .build();
  }
}
