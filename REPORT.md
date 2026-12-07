# Book Tracker — Midterm Project
Team: [three names; confirm instructor approval]

## Problem and purpose
Readers need a simple way to organize books and monitor reading progress. Book Tracker provides a browser interface for adding, editing and deleting books, selecting categories and viewing reading statistics.

## Architecture
HTML/CSS/JavaScript sends HTTP requests to Spring Boot REST controllers. A service processes data and uses Spring Data JPA repositories to access PostgreSQL. The database contains Category and Book entities linked by a one-to-many relationship through books.category_id.

## Features and data summary
The interface supports CRUD for books and shows counts for Want to read, Reading, Completed and Total. Server-side validation rejects missing fields, invalid statuses and unknown categories. Database credentials are provided using environment variables.

## Demonstration evidence (insert after running)
- Screenshot 1: main page with books and statistics.
- Screenshot 2: editing a book and updated summary.
- Screenshot 3: API response and related PostgreSQL tables.
- Screenshot 4: same book visible after restarting the application.
- Record actual validation and delete test outcomes.

## Conclusion
The proposed implementation integrates a browser, REST API and relational database in one application. Final conclusions and test outcomes must be confirmed after running the application.
