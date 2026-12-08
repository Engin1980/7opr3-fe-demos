package cz.osu.prf.kip.bespringboot.movie;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import jakarta.servlet.http.Cookie;
import java.time.LocalDate;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

/** Kazdy test bezi v transakci, ktera se vrati zpet, takze testy se navzajem neovlivnuji. */
@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class MovieApiTests {

  @Autowired MockMvc mvc;

  private String token;

  @BeforeEach
  void login() throws Exception {
    token =
        mvc.perform(
                post("/api/auth/login")
                    .contentType(MediaType.APPLICATION_JSON)
                    .content("{\"login\":\"demo\",\"password\":\"demo\"}"))
            .andReturn()
            .getResponse()
            .getCookie("JWT")
            .getValue();
  }

  /** Doplni double submit: cookie i hlavicku Authorization. */
  private MockHttpServletRequestBuilder auth(MockHttpServletRequestBuilder b) {
    return b.cookie(new Cookie("JWT", token)).header("Authorization", "Bearer " + token);
  }

  private static final String VALID = "{\"title\":\"Test Movie\",\"releaseYear\":2020,\"rating\":4}";

  @Test
  void unauthenticatedListIs401() throws Exception {
    mvc.perform(get("/api/movies")).andExpect(status().isUnauthorized());
  }

  @Test
  void defaultListIsFirstPageSortedByTitle() throws Exception {
    mvc.perform(auth(get("/api/movies")))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.items.length()").value(10))
        .andExpect(jsonPath("$.pageIndex").value(0))
        .andExpect(jsonPath("$.pageSize").value(10))
        .andExpect(jsonPath("$.totalItems").value(40))
        .andExpect(jsonPath("$.totalPages").value(4))
        .andExpect(jsonPath("$.items[0].title").value("Alien"))
        .andExpect(jsonPath("$.items[0].addedByLogin").exists());
  }

  @Test
  void pagingReturnsRequestedPage() throws Exception {
    mvc.perform(auth(get("/api/movies?page-index=2&page-size=15")))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.items.length()").value(10))
        .andExpect(jsonPath("$.pageIndex").value(2))
        .andExpect(jsonPath("$.totalPages").value(3));
  }

  @Test
  void containsPatternIsCaseInsensitive() throws Exception {
    mvc.perform(auth(get("/api/movies?contains-pattern=THE MATRIX")))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.totalItems").value(1))
        .andExpect(jsonPath("$.items[0].title").value("The Matrix"));
  }

  @Test
  void percentInPatternIsLiteral() throws Exception {
    mvc.perform(auth(get("/api/movies?contains-pattern=%25")))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.totalItems").value(0));
  }

  @Test
  void sortsDescendingByRating() throws Exception {
    mvc.perform(auth(get("/api/movies?sort-column=rating&sort-direction=desc&page-size=5")))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.items[0].rating").value(5))
        .andExpect(jsonPath("$.items[4].rating").value(5));
  }

  @Test
  void sortsByAuthorLogin() throws Exception {
    mvc.perform(auth(get("/api/movies?sort-column=addedBy")))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.items[0].addedByLogin").value("alice"));
  }

  @Test
  void invalidQueryParametersAre400() throws Exception {
    mvc.perform(auth(get("/api/movies?sort-column=password"))).andExpect(status().isBadRequest());
    mvc.perform(auth(get("/api/movies?sort-direction=up"))).andExpect(status().isBadRequest());
    mvc.perform(auth(get("/api/movies?page-size=0"))).andExpect(status().isBadRequest());
    mvc.perform(auth(get("/api/movies?page-size=101"))).andExpect(status().isBadRequest());
    mvc.perform(auth(get("/api/movies?page-index=-1"))).andExpect(status().isBadRequest());
    mvc.perform(auth(get("/api/movies?page-index=abc"))).andExpect(status().isBadRequest());
  }

  @Test
  void createSetsAddedAtAndAddedBy() throws Exception {
    mvc.perform(auth(post("/api/movies")).contentType(MediaType.APPLICATION_JSON).content(VALID))
        .andExpect(status().isCreated())
        .andExpect(jsonPath("$.id").isNumber())
        .andExpect(jsonPath("$.title").value("Test Movie"))
        .andExpect(jsonPath("$.addedByLogin").value("demo"))
        .andExpect(jsonPath("$.addedAt").value(LocalDate.now().toString()));
  }

  @Test
  void createValidatesInput() throws Exception {
    mvc.perform(
            auth(post("/api/movies"))
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"title\":\" \",\"releaseYear\":1500,\"rating\":9}"))
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"))
        .andExpect(jsonPath("$.fieldErrors.title").exists())
        .andExpect(jsonPath("$.fieldErrors.releaseYear").exists())
        .andExpect(jsonPath("$.fieldErrors.rating").exists());
  }

  @Test
  void updateChangesFieldsButKeepsAuthor() throws Exception {
    String created =
        mvc.perform(
                auth(post("/api/movies")).contentType(MediaType.APPLICATION_JSON).content(VALID))
            .andReturn()
            .getResponse()
            .getContentAsString();
    int id = JsonPath.read(created, "$.id");

    mvc.perform(
            auth(put("/api/movies/" + id))
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"title\":\"Renamed\",\"releaseYear\":2001,\"rating\":1}"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.title").value("Renamed"))
        .andExpect(jsonPath("$.releaseYear").value(2001))
        .andExpect(jsonPath("$.rating").value(1))
        .andExpect(jsonPath("$.addedByLogin").value("demo"));
  }

  @Test
  void deleteRemovesMovie() throws Exception {
    String created =
        mvc.perform(
                auth(post("/api/movies")).contentType(MediaType.APPLICATION_JSON).content(VALID))
            .andReturn()
            .getResponse()
            .getContentAsString();
    int id = JsonPath.read(created, "$.id");

    mvc.perform(auth(delete("/api/movies/" + id))).andExpect(status().isNoContent());
    mvc.perform(auth(get("/api/movies/" + id))).andExpect(status().isNotFound());
  }

  @Test
  void unknownMovieIs404() throws Exception {
    mvc.perform(auth(get("/api/movies/999999")))
        .andExpect(status().isNotFound())
        .andExpect(jsonPath("$.code").value("NOT_FOUND"));
    mvc.perform(auth(put("/api/movies/999999")).contentType(MediaType.APPLICATION_JSON).content(VALID))
        .andExpect(status().isNotFound());
    mvc.perform(auth(delete("/api/movies/999999"))).andExpect(status().isNotFound());
  }
}
