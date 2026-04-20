# Library REST API

  A RESTful API for a Book Library, built as a university assignment demonstrating ASP.NET Core-style REST architectural principles.

  ## Tech Stack
  - **Backend**: Node.js + Express 5 (following ASP.NET Core REST conventions)
  - **Database**: PostgreSQL + Drizzle ORM
  - **Frontend**: React + Vite
  - **API Spec**: OpenAPI 3.1 with Zod validation

  ## Domain: Book Library
  - **Books**: Full CRUD with filtering, genre stats
  - **Authors**: Full CRUD with book counts

  ## REST Principles Demonstrated
  - Proper HTTP verbs (GET, POST, PUT, PATCH, DELETE)
  - Correct status codes (200, 201, 204, 400, 404)
  - Resource-based URL design (/api/books, /api/authors)
  - JSON request/response with validation
  - Separation of concerns (routes, controllers, schema)

  ## UML Diagrams
  The frontend includes Class, Sequence, and Component diagrams illustrating the REST API architecture.

  ## API Endpoints
  | Method | Endpoint | Description |
  |--------|----------|-------------|
  | GET | /api/books | List all books |
  | POST | /api/books | Create a book |
  | GET | /api/books/:id | Get a book |
  | PUT | /api/books/:id | Update a book |
  | DELETE | /api/books/:id | Delete a book |
  | GET | /api/books/stats | Book statistics |
  | GET | /api/authors | List all authors |
  | POST | /api/authors | Create an author |
  | GET | /api/authors/:id | Get an author |
  | PUT | /api/authors/:id | Update an author |
  | DELETE | /api/authors/:id | Delete an author |
  