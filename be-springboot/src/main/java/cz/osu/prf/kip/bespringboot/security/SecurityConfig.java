package cz.osu.prf.kip.bespringboot.security;

import static org.springframework.security.config.Customizer.withDefaults;

import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;

/**
 * Bezstavove zabezpeceni: zadna session, zadny formularovy login ani basic auth. O autentizaci
 * rozhoduje JWT (double submit cookie). Role se nereseji - staci byt prihlaseny.
 */
@Configuration
@RequiredArgsConstructor
public class SecurityConfig {

  private final DoubleSubmitBearerTokenResolver tokenResolver;
  private final JsonAuthErrorHandlers authErrorHandlers;

  @Bean
  SecurityFilterChain securityFilterChain(HttpSecurity http) {
    http
        // CSRF ochranu zajistuje double submit JWT (cookie + hlavicka), ne Spring CSRF token
        .csrf(AbstractHttpConfigurer::disable)
        .cors(withDefaults())
        .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
        .formLogin(AbstractHttpConfigurer::disable)
        .httpBasic(AbstractHttpConfigurer::disable)
        .logout(AbstractHttpConfigurer::disable)
        .authorizeHttpRequests(
            a ->
                a.requestMatchers(HttpMethod.OPTIONS, "/**")
                    .permitAll()
                    .requestMatchers("/api/auth/login", "/api/auth/logout")
                    .permitAll()
                    .anyRequest()
                    .authenticated())
        .exceptionHandling(e -> e.authenticationEntryPoint(authErrorHandlers))
        .oauth2ResourceServer(
            o ->
                o.bearerTokenResolver(tokenResolver)
                    .authenticationEntryPoint(authErrorHandlers)
                    .jwt(withDefaults()));
    return http.build();
  }
}
