# LearnSphere - Learning Platform with Password Reset

This is a Spring Boot application that provides a learning platform with user authentication, instructor management, and password reset functionality.

## Features

- **User Authentication**: JWT-based authentication system
- **User Management**: Register and manage users and instructors
- **Password Reset**: Email-based password reset with token system
- **Role-based Access**: Support for regular users and instructors
- **Database**: MySQL integration with JPA

## API Endpoints

### Authentication
- `POST /api/learnsphere/auth/create-user` - Register a new user
- `POST /api/learnsphere/auth/create-instructor` - Register a new instructor
- `POST /api/learnsphere/auth/login` - User login
- `GET /api/learnsphere/auth/user/{id}` - Get user by ID
- `GET /api/learnsphere/auth/instructor/{id}` - Get instructor by ID

### Password Reset
- `POST /api/learnsphere/auth/forgot-password` - Request password reset
- `POST /api/learnsphere/auth/reset-password` - Reset password with token

## Configuration

### Database
Update `application.properties` with your MySQL database credentials:
```properties
spring.datasource.url=jdbc:mysql://localhost:3306/learnsphere_db
spring.datasource.username=your_username
spring.datasource.password=your_password
```

### Email Configuration
Update the email settings in `application.properties`:
```properties
spring.mail.host=smtp.gmail.com
spring.mail.port=587
spring.mail.username=your-email@gmail.com
spring.mail.password=your-app-password
spring.mail.properties.mail.smtp.auth=true
spring.mail.properties.mail.smtp.starttls.enable=true
```

### JWT Configuration
```properties
jwt.secret=your-jwt-secret-key
jwt.expirationMs=86400000
```

## Running the Application

1. Ensure MySQL is running and the database exists
2. Update the configuration in `application.properties`
3. Run the application:
   ```bash
   mvn spring-boot:run
   ```

## Password Reset Flow

1. User requests password reset by providing email
2. System generates a unique token valid for 15 minutes
3. Reset link is sent to user's email
4. User clicks the link and enters new password
5. System validates token and updates password

## Dependencies

- Spring Boot 3.1.1
- Spring Security
- Spring Data JPA
- MySQL Connector
- JWT (JSON Web Tokens)
- Spring Mail
- Lombok
- BCrypt Password Encoder

## Database Schema

The application uses the following main entities:
- `User`: Stores user information and authentication data
- `Instructor`: Extended user information for instructors
- `ResetToken`: Manages password reset tokens

## Testing

Run the tests with:
```bash
mvn test
```

The application includes integration tests for the password reset functionality. 