package com.example.booktracker;
import jakarta.validation.Valid;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import java.util.*;
@RestController @RequestMapping("/api")
public class BookController {
    private final BookService service;
    public BookController(BookService service){this.service=service;}
    @GetMapping("/books") public List<Book> all(){return service.all();}
    @GetMapping("/books/{id}") public Book get(@PathVariable Long id){return service.find(id);}
    @GetMapping("/categories") public List<Category> categories(){return service.categories();}
    @GetMapping("/summary") public Map<String,Long> summary(){return service.summary();}
    @PostMapping("/books") @ResponseStatus(HttpStatus.CREATED) public Book create(@Valid @RequestBody BookRequest request){return service.create(request);}
    @PutMapping("/books/{id}") public Book update(@PathVariable Long id,@Valid @RequestBody BookRequest request){return service.update(id,request);}
    @DeleteMapping("/books/{id}") @ResponseStatus(HttpStatus.NO_CONTENT) public void delete(@PathVariable Long id){service.delete(id);}
}
