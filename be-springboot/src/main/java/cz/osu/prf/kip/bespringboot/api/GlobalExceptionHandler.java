package cz.osu.prf.kip.bespringboot.api;

import java.util.LinkedHashMap;
import java.util.Map;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.web.HttpRequestMethodNotSupportedException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.servlet.resource.NoResourceFoundException;

/** Prevod vyjimek z controlleru na jednotnou chybovou odpoved ApiError. */
@Slf4j
@RestControllerAdvice
public class GlobalExceptionHandler {

  @ExceptionHandler(ApiException.class)
  ResponseEntity<ApiError> apiException(ApiException ex) {
    return build(ex.getStatus(), ex.getCode(), ex.getMessage(), null);
  }

  @ExceptionHandler(MethodArgumentTypeMismatchException.class)
  ResponseEntity<ApiError> typeMismatch(MethodArgumentTypeMismatchException ex) {
    return build(
        HttpStatus.BAD_REQUEST, "BAD_REQUEST", "Neplatna hodnota parametru '" + ex.getName() + "'", null);
  }

  @ExceptionHandler(NoResourceFoundException.class)
  ResponseEntity<ApiError> noResource(NoResourceFoundException ex) {
    return build(HttpStatus.NOT_FOUND, "NOT_FOUND", "Zdroj neexistuje", null);
  }

  @ExceptionHandler(HttpRequestMethodNotSupportedException.class)
  ResponseEntity<ApiError> methodNotSupported(HttpRequestMethodNotSupportedException ex) {
    return build(HttpStatus.METHOD_NOT_ALLOWED, "METHOD_NOT_ALLOWED", ex.getMessage(), null);
  }

  /** Posledni zachrana: neocekavana chyba se zaloguje a klient dostane obecnou 500. */
  @ExceptionHandler(Exception.class)
  ResponseEntity<ApiError> unexpected(Exception ex) {
    log.error("Neosetrena chyba", ex);
    return build(HttpStatus.INTERNAL_SERVER_ERROR, "INTERNAL_ERROR", "Neocekavana chyba serveru", null);
  }

  @ExceptionHandler(BadCredentialsException.class)
  ResponseEntity<ApiError> badCredentials(BadCredentialsException ex) {
    return build(HttpStatus.UNAUTHORIZED, "BAD_CREDENTIALS", ex.getMessage(), null);
  }

  @ExceptionHandler(MethodArgumentNotValidException.class)
  ResponseEntity<ApiError> validation(MethodArgumentNotValidException ex) {
    Map<String, String> fields = new LinkedHashMap<>();
    ex.getBindingResult()
        .getFieldErrors()
        .forEach(e -> fields.putIfAbsent(e.getField(), e.getDefaultMessage()));
    return build(HttpStatus.BAD_REQUEST, "VALIDATION_ERROR", "Neplatna data", fields);
  }

  @ExceptionHandler(HttpMessageNotReadableException.class)
  ResponseEntity<ApiError> unreadable(HttpMessageNotReadableException ex) {
    return build(HttpStatus.BAD_REQUEST, "MALFORMED_REQUEST", "Telo pozadavku nelze precist", null);
  }

  private static ResponseEntity<ApiError> build(
      HttpStatus status, String code, String message, Map<String, String> fields) {
    return ResponseEntity.status(status).body(new ApiError(status.value(), code, message, fields));
  }
}
