package com.example.booktracker;
import jakarta.persistence.*;
@Entity @Table(name="books")
public class Book {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    @Column(nullable=false,length=150) private String title;
    @Column(nullable=false,length=100) private String author;
    @Enumerated(EnumType.STRING) @Column(nullable=false) private ReadingStatus status;
    @ManyToOne(optional=false, fetch=FetchType.EAGER) @JoinColumn(name="category_id",nullable=false) private Category category;
    protected Book() {}
    public void update(BookRequest request, Category category) {
        title=request.title().trim(); author=request.author().trim(); status=request.status(); this.category=category;
    }
    public Long getId(){return id;}
    public String getTitle(){return title;}
    public String getAuthor(){return author;}
    public ReadingStatus getStatus(){return status;}
    public Category getCategory(){return category;}
}
