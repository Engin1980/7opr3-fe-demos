package cz.osu.prf.kip.bespringboot.security;

import cz.osu.prf.kip.bespringboot.api.ApiError;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.stereotype.Component;
import tools.jackson.databind.ObjectMapper;

/**
 * Chyby z bezpecnostniho filtru se k {@code @RestControllerAdvice} nedostanou, proto je zde
 * zapisujeme ve stejnem JSON tvaru (ApiError). Bez toho by Spring Security vracel 403 / prazdne telo.
 */
@Component
@RequiredArgsConstructor
public class JsonAuthErrorHandlers implements AuthenticationEntryPoint {

  private final ObjectMapper objectMapper;

  @Override
  public void commence(
      HttpServletRequest request, HttpServletResponse response, AuthenticationException ex)
      throws IOException {
    response.setStatus(HttpStatus.UNAUTHORIZED.value());
    response.setContentType(MediaType.APPLICATION_JSON_VALUE);
    response.setCharacterEncoding("UTF-8");
    objectMapper.writeValue(
        response.getOutputStream(),
        ApiError.of(401, "UNAUTHORIZED", "Neprihlaseny uzivatel nebo neplatny ci expirovany token"));
  }
}
