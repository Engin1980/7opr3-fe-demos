package cz.osu.prf.kip.bespringboot.security;

import cz.osu.prf.kip.bespringboot.config.AppProperties;
import java.time.Instant;
import lombok.RequiredArgsConstructor;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class JwtService {

  private final JwtEncoder encoder;
  private final AppProperties props;

  /** Vydani tokenu pro dany login (subject). */
  public IssuedToken issue(String login) {
    Instant now = Instant.now();
    Instant expiresAt = now.plus(props.jwt().expiration());
    JwtClaimsSet claims =
        JwtClaimsSet.builder().subject(login).issuedAt(now).expiresAt(expiresAt).build();
    String value =
        encoder
            .encode(JwtEncoderParameters.from(JwsHeader.with(MacAlgorithm.HS256).build(), claims))
            .getTokenValue();
    return new IssuedToken(value, expiresAt);
  }

  public record IssuedToken(String value, Instant expiresAt) {}
}
