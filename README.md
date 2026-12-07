
# Enchanted Library

## Project Description

Enchanted Library is a web application for managing books
and tracking reading progress.

Web Technologies Midterm Project.

## Team Members

- Liza
- Aliya

## Main Features

- Add, edit and delete books
- Search by title and author
- Filter books by genre and reading status
- Sort books
- Favorite books and star ratings
- Reading statistics and progress
- Personal reading goals
- Magical dark interface

## Technologies

- HTML
- CSS
- JavaScript
- Java 21
- Spring Boot
- Spring Data JPA
- PostgreSQL
- Docker
- Gradle
- GitHub

## Architecture

Browser -> REST API -> Controller -> Service
-> Repository -> PostgreSQL

## Database

The database contains two related tables:

Books:
- id (Primary Key)
- title
- author
- status
- category_id (Foreign Key)

Categories:
- id (Primary Key)
- name

Relationship: One-to-Many.
One category can contain multiple books.

## REST API

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/books | Get all books |
| GET | /api/categories | Get categories |
| POST | /api/books | Create a book |
| PUT | /api/books/{id} | Update a book |
| DELETE | /api/books/{id} | Delete a book |

Example POST request to /api/books:

```json
{
  "title": "The Hobbit",
  "author": "J.R.R. Tolkien",
  "categoryId": 2,
  "status": "READING"
}
```

## How to Run

Requirements:
- Java 21
- Docker Desktop

Open PowerShell in the project directory:

```powershell
$env:DB_USER = "book_user"
$env:DB_PASSWORD = Read-Host "Database password"
docker compose up -d
.\gradlew.bat bootRun
```

Open the application:

http://localhost:8081

## Data Storage

Database: book_db
PostgreSQL port: 5434
Application port: 8081

Books and categories are stored in PostgreSQL.
The Docker volume provides persistent database storage.

Favorites, ratings and reading goals are stored
in browser LocalStorage.

## Data Visualization

The application calculates:

- Total number of books
- Books to read
- Currently reading books
- Completed books
- Reading progress percentage

## Security and Validation

Required fields are validated.
Database credentials use environment variables.
The application handles invalid requests and API errors.

## Team Contributions

- **Aliya — UI/UX Design:** Website design, visual appearance, HTML and CSS, layout, colors, animations and decorative elements.
- **Liza — Application Functionality:** JavaScript functionality, Spring Boot REST API integration, CRUD operations, PostgreSQL connection, search, filters and reading statistics.

## Sources and Assistance

- Spring Boot documentation
- PostgreSQL documentation
- MDN Web Docs
- Previous Web Technologies laboratory exercises
- ChatGPT assistance with implementation and documentation

## Conclusion

Enchanted Library demonstrates the integration of
a web interface, REST API and relational database.
