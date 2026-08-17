# 📝 Notes REST API — DevSynt Rise Week 3 Internship Project

A complete, production-ready RESTful Notes API built with **Node.js** and **Express.js** following clean architecture, middleware validation, proper HTTP status codes, and REST API conventions.

---

## 🌟 Project Overview

This project was developed for the **DevSynt Rise Week 3 Internship Assignment: Build Your First API**. It provides a robust backend API for managing personal notes with full CRUD (Create, Read, Update, Delete) capabilities, request validation, structured error handling, and in-memory persistence.

---

## 🚀 Features

- **Full CRUD Operations**:
  - `GET /api/notes` — Fetch all notes (with optional `?search=` filter)
  - `GET /api/notes/:id` — Retrieve a single note by ID
  - `POST /api/notes` — Create a new note with automatic ID & timestamps
  - `PUT /api/notes/:id` — Update an existing note's title/content
  - `DELETE /api/notes/:id` — Delete a note by ID
- **Input Validation Middleware**:
  - Validates `title` and `content` existence and type.
  - Rejects empty strings and whitespace-only payloads with `400 Bad Request`.
- **Standard HTTP Status Codes**:
  - `200 OK` — Successful GET, PUT, DELETE operations.
  - `201 Created` — Successful note creation via POST.
  - `400 Bad Request` — Invalid input, empty fields, or non-numeric ID.
  - `404 Not Found` — Resource or endpoint does not exist.
  - `500 Internal Server Error` — Server-side error handler catch-all.
- **Middleware & Architecture**:
  - `express.json()` body-parsing middleware.
  - Custom timestamped request logger middleware.
  - Modular router structure (`routes/notes.js`).
  - Isolated data store module (`data/notes.js`).
  - Global 404 and 500 error handling middleware.
- **Postman Ready**: Detailed requests and responses included for immediate testing.

---

## 🛠️ Technologies Used

- **Runtime**: Node.js (v18+ recommended)
- **Framework**: Express.js (`v4.21+`)
- **Language**: JavaScript (ES Modules) / TypeScript
- **Tooling**: Postman, cURL, Git

---

## 📁 Project Structure

```text
notes-api/
│
├── package.json               # Project metadata, dependencies, and scripts
├── server.js                  # Main Express server entry point
├── README.md                  # Complete documentation and API guide
│
├── data/
│   └── notes.js               # In-memory data store with helper methods
│
├── middleware/
│   └── validateNote.js        # Input validation middleware for title & content
│
└── routes/
    └── notes.js               # Express router for all /api/notes CRUD endpoints
```

---

## ⚙️ Installation & Setup

### 1. Clone the repository
```bash
git clone https://github.com/YOUR_USERNAME/notes-api.git
cd notes-api
```

### 2. Install dependencies
```bash
npm install
```

### 3. Start the server

#### Development Mode:
```bash
npm run dev
```

#### Production / Standard Node:
```bash
npm start
# or
node server.js
```

The server will start at `http://localhost:3000`.

---

## 📡 API Endpoints & Postman Testing Examples

### Base URL
```text
http://localhost:3000/api
```

---

### 1. Get All Notes
* **Method**: `GET`
* **Endpoint**: `/api/notes`
* **Description**: Returns the list of all active notes.

#### Postman / cURL Request:
```bash
curl -X GET http://localhost:3000/api/notes
```

#### Expected Response (`200 OK`):
```json
{
  "success": true,
  "status": 200,
  "count": 3,
  "data": [
    {
      "id": 1,
      "title": "Welcome to Notes API",
      "content": "This is your first note stored in the in-memory array. Explore the CRUD endpoints!",
      "createdAt": "2026-08-16T22:20:00.000Z",
      "updatedAt": "2026-08-16T22:20:00.000Z"
    },
    {
      "id": 2,
      "title": "REST API Principles",
      "content": "RESTful APIs use HTTP verbs: GET for reading, POST for creating, PUT for updating, and DELETE for removing resources.",
      "createdAt": "2026-08-16T22:50:00.000Z",
      "updatedAt": "2026-08-16T22:50:00.000Z"
    },
    {
      "id": 3,
      "title": "Express.js Middleware",
      "content": "Middleware functions have access to req, res, and next. They can run validation, authentication, and logging.",
      "createdAt": "2026-08-16T23:20:00.000Z",
      "updatedAt": "2026-08-16T23:20:00.000Z"
    }
  ]
}
```

---

### 2. Get Single Note by ID
* **Method**: `GET`
* **Endpoint**: `/api/notes/:id`
* **Description**: Returns details of a specific note by numeric ID.

#### Postman / cURL Request:
```bash
curl -X GET http://localhost:3000/api/notes/1
```

#### Expected Response (`200 OK`):
```json
{
  "success": true,
  "status": 200,
  "data": {
    "id": 1,
    "title": "Welcome to Notes API",
    "content": "This is your first note stored in the in-memory array. Explore the CRUD endpoints!",
    "createdAt": "2026-08-16T22:20:00.000Z",
    "updatedAt": "2026-08-16T22:20:00.000Z"
  }
}
```

---

### 3. Create a New Note
* **Method**: `POST`
* **Endpoint**: `/api/notes`
* **Headers**: `Content-Type: application/json`

#### Request Body:
```json
{
  "title": "Learn Node & Express",
  "content": "Building APIs with Express middleware and modular routing is fun and efficient."
}
```

#### Postman / cURL Request:
```bash
curl -X POST http://localhost:3000/api/notes \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Learn Node & Express",
    "content": "Building APIs with Express middleware and modular routing is fun and efficient."
  }'
```

#### Expected Response (`201 Created`):
```json
{
  "success": true,
  "status": 201,
  "message": "Note created successfully.",
  "data": {
    "id": 4,
    "title": "Learn Node & Express",
    "content": "Building APIs with Express middleware and modular routing is fun and efficient.",
    "createdAt": "2026-08-16T23:25:00.000Z",
    "updatedAt": "2026-08-16T23:25:00.000Z"
  }
}
```

---

### 4. Update an Existing Note
* **Method**: `PUT`
* **Endpoint**: `/api/notes/:id`
* **Headers**: `Content-Type: application/json`

#### Request Body:
```json
{
  "title": "Updated Title: Master Express.js",
  "content": "Updated content with advanced middleware techniques."
}
```

#### Postman / cURL Request:
```bash
curl -X PUT http://localhost:3000/api/notes/1 \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Updated Title: Master Express.js",
    "content": "Updated content with advanced middleware techniques."
  }'
```

#### Expected Response (`200 OK`):
```json
{
  "success": true,
  "status": 200,
  "message": "Note with ID 1 updated successfully.",
  "data": {
    "id": 1,
    "title": "Updated Title: Master Express.js",
    "content": "Updated content with advanced middleware techniques.",
    "createdAt": "2026-08-16T22:20:00.000Z",
    "updatedAt": "2026-08-16T23:26:00.000Z"
  }
}
```

---

### 5. Delete a Note
* **Method**: `DELETE`
* **Endpoint**: `/api/notes/:id`

#### Postman / cURL Request:
```bash
curl -X DELETE http://localhost:3000/api/notes/2
```

#### Expected Response (`200 OK`):
```json
{
  "success": true,
  "status": 200,
  "message": "Note with ID 2 deleted successfully.",
  "data": {
    "id": 2,
    "title": "REST API Principles",
    "content": "RESTful APIs use HTTP verbs: GET for reading, POST for creating, PUT for updating, and DELETE for removing resources.",
    "createdAt": "2026-08-16T22:50:00.000Z",
    "updatedAt": "2026-08-16T22:50:00.000Z"
  }
}
```

---

### 6. Validation Error Example (Empty Title / Content)
* **Method**: `POST`
* **Endpoint**: `/api/notes`

#### Request Body:
```json
{
  "title": "",
  "content": "   "
}
```

#### Expected Response (`400 Bad Request`):
```json
{
  "success": false,
  "status": 400,
  "error": "Bad Request",
  "message": "Input validation failed",
  "errors": [
    "Field 'title' cannot be empty or just whitespace.",
    "Field 'content' cannot be empty or just whitespace."
  ]
}
```

---

### 7. Non-Existent Note Example
* **Method**: `GET`
* **Endpoint**: `/api/notes/999`

#### Expected Response (`404 Not Found`):
```json
{
  "success": false,
  "status": 404,
  "error": "Not Found",
  "message": "Note with ID 999 was not found."
}
```

---

## 📊 HTTP Status Codes Reference

| Code | Status Name | When It Is Used |
| :--- | :--- | :--- |
| **`200`** | `OK` | Standard response for successful GET, PUT, and DELETE requests. |
| **`201`** | `Created` | Returned when a new note is successfully created via POST. |
| **`400`** | `Bad Request` | Returned when required input is missing, empty, or ID is invalid. |
| **`404`** | `Not Found` | Returned when the requested note ID or API endpoint does not exist. |
| **`500`** | `Internal Server Error` | Catch-all for unexpected runtime exceptions on the server. |

---

## 🔮 Future Improvements

1. **Persistent Database**: Connect PostgreSQL, MongoDB, or SQLite using an ORM like Prisma or Drizzle.
2. **User Authentication**: Add JWT (JSON Web Token) authentication and user-specific note ownership.
3. **Tags & Categorization**: Support tagging notes and filtering by category or color.
4. **Pagination**: Implement cursor or page-based pagination for large datasets (`/api/notes?page=1&limit=10`).
5. **Rate Limiting**: Add `express-rate-limit` middleware for API abuse prevention.

---

## 📤 GitHub Submission Guide

Follow these steps to push this project to your GitHub repository:

```bash
# 1. Initialize git (if not already initialized)
git init

# 2. Add all files
git add .

# 3. Commit changes
git commit -m "feat: complete DevSynt Rise Week 3 Notes REST API assignment"

# 4. Set main branch
git branch -M main

# 5. Link to your GitHub remote repository
git remote add origin https://github.com/YOUR_USERNAME/notes-api.git

# 6. Push code to GitHub
git push -u origin main
```
