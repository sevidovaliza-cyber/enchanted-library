package com.example.booktracker;
import jakarta.validation.constraints.*;
public record BookRequest(@NotBlank @Size(max=150) String title,
    @NotBlank @Size(max=100) String author, @NotNull ReadingStatus status,
    @NotNull @Positive Long categoryId) {}
