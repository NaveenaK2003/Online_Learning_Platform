# Student Update API Documentation

## Overview
This document describes the API endpoints for updating student details in the LearnSphere application.

## Database Schema
The `user` table has been extended with the following new fields for students:
- `phone_number` (VARCHAR(20)) - Student's phone number
- `address` (TEXT) - Student's address
- `about` (TEXT) - Student's bio/about information
- `portfolio_website_url` (VARCHAR(500)) - Student's portfolio website URL

## API Endpoints

### 1. Update Student Details
**Endpoint**: `PUT /api/learnsphere/users/update-student`

**Description**: Updates student details using the userId in the request body

**Request Body**:
```json
{
  "userId": 1,
  "fullName": "John Doe",
  "email": "john.doe@example.com",
  "phoneNumber": "+1234567890",
  "address": "123 Main St, City, State",
  "about": "I am a passionate student learning new technologies.",
  "portfolioWebsiteUrl": "https://johndoe-portfolio.com"
}
```

**Response**:
```json
{
  "id": 1,
  "fullName": "John Doe",
  "email": "john.doe@example.com",
  "password": "$2a$10$...",
  "isInstructor": false,
  "phoneNumber": "+1234567890",
  "address": "123 Main St, City, State",
  "about": "I am a passionate student learning new technologies.",
  "portfolioWebsiteUrl": "https://johndoe-portfolio.com",
  "createdAt": "2024-01-01T10:00:00.000Z"
}
```

### 2. Update Student by ID
**Endpoint**: `PUT /api/learnsphere/users/students/{id}`

**Description**: Updates student details using the ID in the URL path

**Request Body**:
```json
{
  "fullName": "John Doe",
  "email": "john.doe@example.com",
  "phoneNumber": "+1234567890",
  "address": "123 Main St, City, State",
  "about": "I am a passionate student learning new technologies.",
  "portfolioWebsiteUrl": "https://johndoe-portfolio.com"
}
```

**Response**: Same as above

### 3. Get Student by ID
**Endpoint**: `GET /api/learnsphere/users/students/{id}`

**Description**: Retrieves student details by ID

**Response**:
```json
{
  "id": 1,
  "fullName": "John Doe",
  "email": "john.doe@example.com",
  "password": "$2a$10$...",
  "isInstructor": false,
  "phoneNumber": "+1234567890",
  "address": "123 Main St, City, State",
  "about": "I am a passionate student learning new technologies.",
  "portfolioWebsiteUrl": "https://johndoe-portfolio.com",
  "createdAt": "2024-01-01T10:00:00.000Z"
}
```

### 4. Get All Students
**Endpoint**: `GET /api/learnsphere/users/students`

**Description**: Retrieves all students (non-instructors)

**Response**:
```json
[
  {
    "id": 1,
    "fullName": "John Doe",
    "email": "john.doe@example.com",
    "isInstructor": false,
    "phoneNumber": "+1234567890",
    "address": "123 Main St, City, State",
    "about": "I am a passionate student learning new technologies.",
    "portfolioWebsiteUrl": "https://johndoe-portfolio.com",
    "createdAt": "2024-01-01T10:00:00.000Z"
  }
]
```

## Error Responses

### 400 Bad Request
- User not found: `"User not found with ID: {id}"`
- User is instructor: `"Cannot update instructor details using student update endpoint"`
- Validation errors: Specific validation messages

### 404 Not Found
- Student not found when using GET endpoint

## Validation Rules

### Required Fields
- `userId` (for update-student endpoint)
- `fullName`
- `email` (must be valid email format)

### Optional Fields
- `phoneNumber`
- `address`
- `about`
- `portfolioWebsiteUrl`

## Database Migration
The database migration script `V2__add_student_fields.sql` adds the new columns to the `user` table:

```sql
ALTER TABLE user ADD COLUMN phone_number VARCHAR(20);
ALTER TABLE user ADD COLUMN address TEXT;
ALTER TABLE user ADD COLUMN about TEXT;
ALTER TABLE user ADD COLUMN portfolio_website_url VARCHAR(500);
```

## Usage Examples

### cURL Examples

1. **Update Student Details**:
```bash
curl -X PUT http://localhost:8080/api/learnsphere/users/update-student \
  -H "Content-Type: application/json" \
  -d '{
    "userId": 1,
    "fullName": "John Doe",
    "email": "john.doe@example.com",
    "phoneNumber": "+1234567890",
    "address": "123 Main St, City, State",
    "about": "I am a passionate student learning new technologies.",
    "portfolioWebsiteUrl": "https://johndoe-portfolio.com"
  }'
```

2. **Update Student by ID**:
```bash
curl -X PUT http://localhost:8080/api/learnsphere/users/students/1 \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "John Doe",
    "email": "john.doe@example.com",
    "phoneNumber": "+1234567890",
    "address": "123 Main St, City, State",
    "about": "I am a passionate student learning new technologies.",
    "portfolioWebsiteUrl": "https://johndoe-portfolio.com"
  }'
```

3. **Get Student Details**:
```bash
curl -X GET http://localhost:8080/api/learnsphere/users/students/1
```

4. **Get All Students**:
```bash
curl -X GET http://localhost:8080/api/learnsphere/users/students
``` 