package cz.osu.prf.kip.bespringboot.api;

import java.util.Map;

/**
 * Jednotny tvar chybove odpovedi (pouziva ho jak {@code @RestControllerAdvice}, tak security filtry).
 *
 * @param status HTTP status
 * @param code strojove citelny kod chyby (napr. UNAUTHORIZED, VALIDATION_ERROR, NOT_FOUND)
 * @param message lidsky citelna zprava
 * @param fieldErrors chyby poli formulare (jen u validace), jinak null
 */
public record ApiError(int status, String code, String message, Map<String, String> fieldErrors) {

  public static ApiError of(int status, String code, String message) {
    return new ApiError(status, code, message, null);
  }
}
