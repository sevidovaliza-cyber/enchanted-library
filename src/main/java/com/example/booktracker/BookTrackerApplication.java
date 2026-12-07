package com.example.booktracker;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import java.util.List;
@SpringBootApplication
public class BookTrackerApplication {
    public static void main(String[] args) { SpringApplication.run(BookTrackerApplication.class, args); }
    @Bean CommandLineRunner seed(CategoryRepository repository) {
        return args -> { for (String name : List.of("Classic", "Fantasy", "Fiction", "Non-fiction"))
            if (!repository.existsByName(name)) repository.save(new Category(name)); };
    }
}
