package cz.osu.prf.kip.bespringboot.repository;

import cz.osu.prf.kip.bespringboot.domain.AppUser;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AppUserRepository extends JpaRepository<AppUser, Long> {

  Optional<AppUser> findByLogin(String login);
}
