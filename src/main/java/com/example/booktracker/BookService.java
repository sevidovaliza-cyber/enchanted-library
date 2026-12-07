package com.example.booktracker;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
import java.util.*;
@Service
public class BookService {
    private final BookRepository books;
    private final CategoryRepository categories;
    public BookService(BookRepository books, CategoryRepository categories) { this.books=books; this.categories=categories; }
    public List<Book> all(){return books.findAll();}
    public List<Category> categories(){return categories.findAll();}
    public Book find(Long id){return books.findById(id).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Book not found"));}
    private Category category(Long id){return categories.findById(id).orElseThrow(()->new ResponseStatusException(HttpStatus.BAD_REQUEST,"Category not found"));}
    @Transactional public Book create(BookRequest request){Book b=new Book(); b.update(request,category(request.categoryId())); return books.save(b);}
    @Transactional public Book update(Long id,BookRequest request){Book b=find(id); b.update(request,category(request.categoryId())); return books.save(b);}
    @Transactional public void delete(Long id){books.delete(find(id));}
    public Map<String,Long> summary(){Map<String,Long> result=new LinkedHashMap<>(); for(ReadingStatus s:ReadingStatus.values()) result.put(s.name(),0L); List<Book> list=all(); for(Book b:list) result.merge(b.getStatus().name(),1L,Long::sum); result.put("TOTAL",(long)list.size()); return result;}
}
