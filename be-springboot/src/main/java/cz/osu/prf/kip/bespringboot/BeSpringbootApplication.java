package cz.osu.prf.kip.bespringboot;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

@SpringBootApplication
@ConfigurationPropertiesScan
public class BeSpringbootApplication {

  public static void main(String[] args) {
    SpringApplication.run(BeSpringbootApplication.class, args);
  }

}
