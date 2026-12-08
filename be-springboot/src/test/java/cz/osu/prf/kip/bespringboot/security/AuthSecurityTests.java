package cz.osu.prf.kip.bespringboot.security;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.cookie;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import jakarta.servlet.http.Cookie;
import java.time.Instant;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

@SpringBootTest
@AutoConfigureMockMvc
class AuthSecurityTests {

  /** Endpoint, ktery neexistuje: prihlaseny dostane 404, neprihlaseny 401. */
  private static final String PROTECTED = "/api/movies/999999";

  @Autowired MockMvc mvc;
  @Autowired JwtEncoder encoder;

  private String loginAndGetToken() throws Exception {
    MvcResult result =
        mvc.perform(
                post("/api/auth/login")
                    .contentType(MediaType.APPLICATION_JSON)
                    .content("{\"login\":\"demo\",\"password\":\"demo\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.login").value("demo"))
            .andExpect(cookie().exists("JWT"))
            .andExpect(cookie().httpOnly("JWT", false))
            .andExpect(cookie().path("JWT", "/"))
            .andReturn();
    return result.getResponse().getCookie("JWT").getValue();
  }

  @Test
  void loginWithBadPasswordIs401() throws Exception {
    mvc.perform(
            post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"login\":\"demo\",\"password\":\"wrong\"}"))
        .andExpect(status().isUnauthorized())
        .andExpect(jsonPath("$.code").value("BAD_CREDENTIALS"));
  }

  @Test
  void loginWithBlankFieldsIs400() throws Exception {
    mvc.perform(
            post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"login\":\"\",\"password\":\"\"}"))
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.fieldErrors.login").exists());
  }

  @Test
  void anonymousIs401WithJsonBody() throws Exception {
    mvc.perform(get(PROTECTED))
        .andExpect(status().isUnauthorized())
        .andExpect(jsonPath("$.code").value("UNAUTHORIZED"));
  }

  @Test
  void cookieAndHeaderTogetherAreAccepted() throws Exception {
    String token = loginAndGetToken();
    mvc.perform(
            get(PROTECTED).cookie(new Cookie("JWT", token)).header("Authorization", "Bearer " + token))
        .andExpect(status().isNotFound()); // projde autentizaci, dalsi vrstva endpoint nezna
  }

  @Test
  void onlyCookieIs401() throws Exception {
    String token = loginAndGetToken();
    mvc.perform(get(PROTECTED).cookie(new Cookie("JWT", token))).andExpect(status().isUnauthorized());
  }

  @Test
  void onlyHeaderIs401() throws Exception {
    String token = loginAndGetToken();
    mvc.perform(get(PROTECTED).header("Authorization", "Bearer " + token))
        .andExpect(status().isUnauthorized());
  }

  @Test
  void mismatchedCookieAndHeaderIs401() throws Exception {
    String token = loginAndGetToken();
    mvc.perform(
            get(PROTECTED)
                .cookie(new Cookie("JWT", token))
                .header("Authorization", "Bearer " + token + "x"))
        .andExpect(status().isUnauthorized());
  }

  @Test
  void expiredTokenIs401() throws Exception {
    Instant past = Instant.now().minusSeconds(3600);
    JwtClaimsSet claims =
        JwtClaimsSet.builder().subject("demo").issuedAt(past.minusSeconds(60)).expiresAt(past).build();
    String token =
        encoder
            .encode(JwtEncoderParameters.from(JwsHeader.with(MacAlgorithm.HS256).build(), claims))
            .getTokenValue();
    mvc.perform(
            get(PROTECTED).cookie(new Cookie("JWT", token)).header("Authorization", "Bearer " + token))
        .andExpect(status().isUnauthorized());
  }

  @Test
  void logoutClearsCookie() throws Exception {
    MvcResult result =
        mvc.perform(post("/api/auth/logout")).andExpect(status().isNoContent()).andReturn();
    Cookie c = result.getResponse().getCookie("JWT");
    assertThat(c).isNotNull();
    assertThat(c.getMaxAge()).isZero();
  }
}
