package cz.osu.prf.kip.bespringboot.repository;

import cz.osu.prf.kip.bespringboot.domain.Movie;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface MovieRepository
    extends JpaRepository<Movie, Long>, JpaSpecificationExecutor<Movie> {

  /** Nacte autora spolu s filmy jednim dotazem (jinak by vznikl N+1 dotazu pri mapovani na DTO). */
  @Override
  @EntityGraph(attributePaths = "addedBy")
  Page<Movie> findAll(Specification<Movie> spec, Pageable pageable);
}
