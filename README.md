# Book Tracker
A web application for readers to organize books by category and reading status. Demo records are fictional or public book metadata; no personal information is needed.

## Team (replace placeholders with actual names and verified contributions)
- Student 1: frontend and browser integration.
- Student 2: REST controller, service and validation.
- Student 3: database entities, repositories, summary and integration tests.

## Setup (Windows PowerShell)
Install JDK 21, Docker Desktop and Gradle 8.14.3 (or use IntelliJ IDEA Gradle integration to generate the wrapper). Open Docker Desktop and a terminal in this project. Set a local password; do not commit it.
```powershell
$env:DB_USER = 'book_user'
$env:DB_PASSWORD = Read-Host 'Local database password'
docker compose up -d
gradle wrapper --gradle-version 8.14.3
.\gradlew.bat bootRun
```
The generated wrapper files (including jar) must be committed to GitHub. Open http://localhost:8081. Use the same environment variables on every restart. Optional DB_URL defaults to jdbc:postgresql://localhost:5434/book_db. Docker volume book_data persists records. Do not run docker compose down -v unless intentionally deleting data.

## Architecture and data model
Browser fetch -> Controller -> Service -> JPA repositories -> PostgreSQL. Category(id PK, name unique) has many Books(id PK, title, author, status, category_id FK). Each Book belongs to one Category. Four categories are seeded on startup. Books are not reseeded.

## API
| Method | Path | Success |
|---|---|---|
| GET | /api/books | 200 |
| GET | /api/books/{id} | 200 |
| POST | /api/books | 201 |
| PUT | /api/books/{id} | 200 |
| DELETE | /api/books/{id} | 204 |
| GET | /api/categories | 200 |
| GET | /api/summary | 200 |

Sample POST or PUT JSON (replace categoryId with an actual ID from GET /api/categories):
```json
{"title":"Demo Book","author":"Example Author","categoryId":1,"status":"READING"}
```
Invalid fields or unknown categories return 400; missing books return 404. Status is an enum. Summary counts all books by status on the server and displays labeled totals in the UI. Secrets are supplied via environment variables. No login; local educational demo only.

## Manual verification (not yet executed)
1. GET /api/categories, then create a demo book in the UI.
2. Edit status to Completed and confirm the summary updates.
3. Stop Spring Boot (Ctrl+C), start it again, refresh and verify the book remains.
4. Delete the book and confirm it disappears and the summary updates.
5. Test invalid POST with empty title; expect 400. Test unknown ID; expect 404.
6. Stop backend and click Refresh in the open browser; verify readable error feedback.
7. Inspect PostgreSQL with `docker compose exec db psql -U book_user -d book_db` then `SELECT * FROM categories;` and `SELECT * FROM books;`.

## Sources and assistance
Spring Boot documentation: https://docs.spring.io/spring-boot/ ; PostgreSQL documentation: https://www.postgresql.org/docs/ ; Gradle documentation: https://docs.gradle.org/ . Initial code and documentation generated with ChatGPT; disclose this if instructor permits AI assistance. Team must review, test and explain their actual contributions. No previous lab source files were copied into this draft.
