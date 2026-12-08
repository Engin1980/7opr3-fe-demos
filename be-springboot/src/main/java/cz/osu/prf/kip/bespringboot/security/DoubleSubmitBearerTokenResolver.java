package cz.osu.prf.kip.bespringboot.security;

import cz.osu.prf.kip.bespringboot.config.AppProperties;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.server.resource.BearerTokenErrors;
import org.springframework.security.oauth2.server.resource.web.BearerTokenResolver;
import org.springframework.stereotype.Component;

/**
 * Double submit cookie: JWT musi prijit dvakrat - v cookie i v hlavicce {@code Authorization:
 * Bearer}. Token se prijme jen pokud se obe hodnoty shoduji. Samotnou platnost (podpis, expiraci)
 * pak overi standardni JwtDecoder.
 */
@Component
@RequiredArgsConstructor
public class DoubleSubmitBearerTokenResolver implements BearerTokenResolver {

  private static final String PREFIX = "Bearer ";

  private final AppProperties props;

  @Override
  public String resolve(HttpServletRequest request) {
    String header = request.getHeader(HttpHeaders.AUTHORIZATION);
    String cookie = readCookie(request);

    if (header == null && cookie == null) {
      return null; // anonymni pozadavek, o odmitnuti rozhodne autorizacni pravidla
    }
    if (header == null || !header.startsWith(PREFIX) || cookie == null) {
      throw new OAuth2AuthenticationException(
          BearerTokenErrors.invalidRequest("JWT musi byt v cookie i v hlavicce Authorization"));
    }
    String fromHeader = header.substring(PREFIX.length()).trim();
    if (!constantTimeEquals(fromHeader, cookie)) {
      throw new OAuth2AuthenticationException(
          BearerTokenErrors.invalidToken("JWT v cookie a v hlavicce se neshoduje"));
    }
    return fromHeader;
  }

  private String readCookie(HttpServletRequest request) {
    Cookie[] cookies = request.getCookies();
    if (cookies == null) {
      return null;
    }
    for (Cookie c : cookies) {
      if (c.getName().equals(props.jwt().cookieName())) {
        return c.getValue();
      }
    }
    return null;
  }

  private static boolean constantTimeEquals(String a, String b) {
    return MessageDigest.isEqual(a.getBytes(StandardCharsets.UTF_8), b.getBytes(StandardCharsets.UTF_8));
  }
}
