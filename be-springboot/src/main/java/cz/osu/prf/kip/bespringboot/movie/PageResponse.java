package cz.osu.prf.kip.bespringboot.movie;

import java.util.List;
import org.springframework.data.domain.Page;

/** Vlastni DTO stranky (Spring PageImpl se do JSONu neserializuje stabilne). */
public record PageResponse<T>(
    List<T> items, int pageIndex, int pageSize, long totalItems, int totalPages) {

  public static <T> PageResponse<T> from(Page<T> page) {
    return new PageResponse<>(
        page.getContent(),
        page.getNumber(),
        page.getSize(),
        page.getTotalElements(),
        page.getTotalPages());
  }
}
