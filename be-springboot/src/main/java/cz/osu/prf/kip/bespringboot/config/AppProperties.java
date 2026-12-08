package cz.osu.prf.kip.bespringboot.config;

import java.time.Duration;
import java.util.List;
import org.springframework.boot.context.properties.ConfigurationProperties;

/** Vsechna vlastni konfigurace aplikace (prefix "app" v application.properties). */
@ConfigurationProperties(prefix = "app")
public record AppProperties(DemoUser demoUser, Jwt jwt, Cors cors) {

  public record DemoUser(String login, String password) {}

  public record Jwt(String secret, Duration expiration, String cookieName) {}

  public record Cors(List<String> allowedOrigins) {}
}
