package cz.osu.prf.kip.bespringboot.movie;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** Telo pozadavku pro pridani i editaci filmu. */
public record MovieRequest(
    @NotBlank @Size(max = 200) String title,
    @NotNull @Min(1888) @Max(2100) Integer releaseYear,
    @NotNull @Min(0) @Max(5) Integer rating) {}
