# System Architecture

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                         CLIENT LAYER                         │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │           React Frontend (Port 3000)                  │  │
│  │  • Login/Register Pages                              │  │
│  │  • Dashboard                                         │  │
│  │  • Task Management UI                                │  │
│  │  • Responsive Design                                 │  │
│  └──────────────────────────────────────────────────────┘  │
└────────────────────────┬────────────────────────────────────┘
                         │
                         │ HTTP/HTTPS
                         │ REST API Calls
                         │ JWT Token in Headers
                         │
┌────────────────────────▼────────────────────────────────────┐
│                      API GATEWAY LAYER                       │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │         Express.js Server (Port 5000)                │  │
│  │                                                       │  │
│  │  Security Middleware:                                │  │
│  │  • Helmet (Security Headers)                         │  │
│  │  • CORS (Cross-Origin)                               │  │
│  │  • Rate Limiting (100 req/15min)                     │  │
│  │  • Body Parser                                       │  │
│  │  • Morgan (Logging)                                  │  │
│  └──────────────────────────────────────────────────────┘  │
└────────────────────────┬────────────────────────────────────┘
                         │
                         │
┌────────────────────────▼────────────────────────────────────┐
│                      ROUTING LAYER                           │
│                                                              │
│  ┌─────────────────────┐      ┌─────────────────────┐      │
│  │   Auth Routes       │      │    Task Routes      │      │
│  │  /api/v1/auth/*     │      │   /api/v1/tasks/*   │      │
│  └─────────────────────┘      └─────────────────────┘      │
└────────────────────────┬────────────────────────────────────┘
                         │
                         │
┌────────────────────────▼────────────────────────────────────┐
│                    MIDDLEWARE LAYER                          │
│                                                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │ Authenticate │  │  Authorize   │  │   Validate   │     │
│  │  (JWT Check) │  │ (Role Check) │  │ (Input Check)│     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
└────────────────────────┬────────────────────────────────────┘
                         │
                         │
┌────────────────────────▼────────────────────────────────────┐
│                   CONTROLLER LAYER                           │
│                                                              │
│  ┌─────────────────────┐      ┌─────────────────────┐      │
│  │  Auth Controller    │      │   Task Controller   │      │
│  │  • register()       │      │   • getTasks()      │      │
│  │  • login()          │      │   • createTask()    │      │
│  │  • getMe()          │      │   • updateTask()    │      │
│  │                     │      │   • deleteTask()    │      │
│  └─────────────────────┘      └─────────────────────┘      │
└────────────────────────┬────────────────────────────────────┘
                         │
                         │
┌────────────────────────▼────────────────────────────────────┐
│                      MODEL LAYER                             │
│                                                              │
│  ┌─────────────────────┐      ┌─────────────────────┐      │
│  │    User Model       │      │    Task Model       │      │
│  │  • id (UUID)        │      │  • id (UUID)        │      │
│  │  • username         │      │  • title            │      │
│  │  • email            │      │  • description      │      │
│  │  • password (hash)  │      │  • status           │      │
│  │  • role             │      │  • priority         │      │
│  │  • isActive         │      │  • dueDate          │      │
│  │                     │──┐   │  • userId (FK)      │      │
│  └─────────────────────┘  │   └─────────────────────┘      │
│                            │                                 │
│                            └──── One-to-Many Relationship    │
└────────────────────────┬────────────────────────────────────┘
                         │
                         │ Sequelize ORM
                         │
┌────────────────────────▼────────────────────────────────────┐
│                     DATABASE LAYER                           │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │         PostgreSQL Database (Port 5432)              │  │
│  │                                                       │  │
│  │  Tables:                                             │  │
│  │  • Users (with indexes on email)                     │  │
│  │  • Tasks (with indexes on userId, status, priority)  │  │
│  │                                                       │  │
│  │  Features:                                           │  │
│  │  • Connection Pooling                                │  │
│  │  • Transactions                                      │  │
│  │  • Foreign Key Constraints                           │  │
│  │  • Cascade Delete                                    │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

## Request Flow

### 1. User Registration Flow

```
User Input (Frontend)
    │
    ├─ Username: "john_doe"
    ├─ Email: "john@example.com"
    ├─ Password: "Password@123"
    └─ Role: "user"
    │
    ▼
POST /api/v1/auth/register
    │
    ▼
Validation Middleware
    │
    ├─ Check email format
    ├─ Check password strength
    ├─ Check username format
    └─ Sanitize inputs
    │
    ▼
Auth Controller (register)
    │
    ├─ Check if user exists
    │   └─ Query: SELECT * FROM Users WHERE email = ?
    │
    ├─ Hash password (bcrypt)
    │   └─ Salt rounds: 10
    │
    ├─ Create user
    │   └─ INSERT INTO Users (...)
    │
    └─ Generate JWT token
        └─ jwt.sign({ id: user.id }, SECRET, { expiresIn: '7d' })
    │
    ▼
Response
    │
    └─ { success: true, data: { user, token } }
```

### 2. User Login Flow

```
User Input (Frontend)
    │
    ├─ Email: "john@example.com"
    └─ Password: "Password@123"
    │
    ▼
POST /api/v1/auth/login
    │
    ▼
Validation Middleware
    │
    ├─ Check email format
    └─ Check password exists
    │
    ▼
Auth Controller (login)
    │
    ├─ Find user by email
    │   └─ Query: SELECT * FROM Users WHERE email = ?
    │
    ├─ Check if user exists
    │
    ├─ Verify password
    │   └─ bcrypt.compare(inputPassword, hashedPassword)
    │
    ├─ Check if user is active
    │
    └─ Generate JWT token
        └─ jwt.sign({ id: user.id }, SECRET, { expiresIn: '7d' })
    │
    ▼
Response
    │
    └─ { success: true, data: { user, token } }
```

### 3. Create Task Flow (Protected)

```
User Request (Frontend)
    │
    ├─ Headers: Authorization: Bearer <JWT_TOKEN>
    └─ Body: { title, description, status, priority, dueDate }
    │
    ▼
POST /api/v1/tasks
    │
    ▼
Authentication Middleware
    │
    ├─ Extract token from header
    ├─ Verify token with JWT_SECRET
    ├─ Decode user ID from token
    ├─ Fetch user from database
    └─ Attach user to request (req.user)
    │
    ▼
Validation Middleware
    │
    ├─ Check title is not empty
    ├─ Validate status enum
    ├─ Validate priority enum
    └─ Validate date format
    │
    ▼
Task Controller (createTask)
    │
    ├─ Extract data from request body
    ├─ Add userId from req.user.id
    │
    └─ Create task
        └─ INSERT INTO Tasks (title, description, status, priority, dueDate, userId)
    │
    ▼
Response
    │
    └─ { success: true, data: task }
```

### 4. Get Tasks Flow (Protected)

```
User Request (Frontend)
    │
    ├─ Headers: Authorization: Bearer <JWT_TOKEN>
    └─ Query: ?status=pending&priority=high&page=1&limit=10
    │
    ▼
GET /api/v1/tasks
    │
    ▼
Authentication Middleware
    │
    └─ Verify JWT and attach user
    │
    ▼
Task Controller (getTasks)
    │
    ├─ Extract query parameters
    │   ├─ status
    │   ├─ priority
    │   ├─ page
    │   └─ limit
    │
    ├─ Build WHERE clause
    │   ├─ If user role = 'user': WHERE userId = req.user.id
    │   ├─ If user role = 'admin': No userId filter
    │   ├─ Add status filter if provided
    │   └─ Add priority filter if provided
    │
    ├─ Calculate pagination
    │   ├─ offset = (page - 1) * limit
    │   └─ limit = limit
    │
    └─ Query database
        └─ SELECT * FROM Tasks WHERE ... LIMIT ? OFFSET ?
    │
    ▼
Response
    │
    └─ { 
          success: true, 
          data: { 
            tasks: [...],
            pagination: { total, page, pages }
          }
        }
```

## Security Flow

### JWT Authentication Flow

```
1. User Login
   └─ Server generates JWT token
      └─ Token contains: { id: userId, iat: timestamp, exp: expiry }
      └─ Signed with JWT_SECRET

2. Client stores token
   └─ localStorage.setItem('token', token)

3. Subsequent requests
   └─ Client sends: Authorization: Bearer <token>

4. Server validates
   ├─ Extract token from header
   ├─ Verify signature with JWT_SECRET
   ├─ Check expiration
   ├─ Decode user ID
   └─ Fetch user from database

5. If valid
   └─ Attach user to request
   └─ Continue to controller

6. If invalid
   └─ Return 401 Unauthorized
```

### Password Security Flow

```
Registration:
    Password: "Password@123"
        │
        ▼
    Validation
        ├─ Min 6 characters
        ├─ At least 1 uppercase
        ├─ At least 1 lowercase
        └─ At least 1 number
        │
        ▼
    Generate Salt (bcrypt)
        └─ Salt rounds: 10
        │
        ▼
    Hash Password
        └─ bcrypt.hash(password, salt)
        │
        ▼
    Store in Database
        └─ Hashed: "$2a$10$..."

Login:
    Input Password: "Password@123"
        │
        ▼
    Fetch User
        └─ Get hashed password from DB
        │
        ▼
    Compare
        └─ bcrypt.compare(inputPassword, hashedPassword)
        │
        ▼
    Result: true/false
```

## Database Schema Relationships

```
┌─────────────────────────────────┐
│           Users Table            │
├─────────────────────────────────┤
│ id (PK, UUID)                   │
│ username (UNIQUE)               │
│ email (UNIQUE, INDEXED)         │
│ password (HASHED)               │
│ role (ENUM: user, admin)        │
│ isActive (BOOLEAN)              │
│ createdAt (TIMESTAMP)           │
│ updatedAt (TIMESTAMP)           │
└────────────┬────────────────────┘
             │
             │ One-to-Many
             │ (One User has Many Tasks)
             │
             ▼
┌─────────────────────────────────┐
│           Tasks Table            │
├─────────────────────────────────┤
│ id (PK, UUID)                   │
│ title (VARCHAR)                 │
│ description (TEXT)              │
│ status (ENUM, INDEXED)          │
│ priority (ENUM, INDEXED)        │
│ dueDate (TIMESTAMP)             │
│ userId (FK, INDEXED) ───────────┼─── References Users.id
│ createdAt (TIMESTAMP)           │     ON DELETE CASCADE
│ updatedAt (TIMESTAMP)           │
└─────────────────────────────────┘
```

## API Response Format

### Success Response
```json
{
  "success": true,
  "message": "Operation successful",
  "data": {
    // Response data here
  }
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error message",
  "errors": [
    {
      "field": "email",
      "message": "Email is required"
    }
  ]
}
```

## Middleware Stack

```
Request
    │
    ▼
┌─────────────────────┐
│  Helmet             │  Security headers
└──────────┬──────────┘
           ▼
┌─────────────────────┐
│  CORS               │  Cross-origin requests
└──────────┬──────────┘
           ▼
┌─────────────────────┐
│  Rate Limiter       │  100 requests/15min
└──────────┬──────────┘
           ▼
┌─────────────────────┐
│  Body Parser        │  Parse JSON
└──────────┬──────────┘
           ▼
┌─────────────────────┐
│  Morgan             │  HTTP logging
└──────────┬──────────┘
           ▼
┌─────────────────────┐
│  Route Handler      │  Match route
└──────────┬──────────┘
           ▼
┌─────────────────────┐
│  Authenticate       │  Verify JWT (if protected)
└──────────┬──────────┘
           ▼
┌─────────────────────┐
│  Authorize          │  Check role (if needed)
└──────────┬──────────┘
           ▼
┌─────────────────────┐
│  Validate           │  Validate input
└──────────┬──────────┘
           ▼
┌─────────────────────┐
│  Controller         │  Business logic
└──────────┬──────────┘
           ▼
┌─────────────────────┐
│  Error Handler      │  Catch errors
└──────────┬──────────┘
           ▼
        Response
```

## Deployment Architecture (Docker)

```
┌─────────────────────────────────────────────────────────┐
│                    Docker Host                           │
│                                                          │
│  ┌────────────────────────────────────────────────┐    │
│  │         Docker Network (task-network)          │    │
│  │                                                 │    │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────┐│    │
│  │  │   Frontend   │  │   Backend    │  │ DB   ││    │
│  │  │   (Nginx)    │  │  (Node.js)   │  │(PG)  ││    │
│  │  │   Port: 80   │  │  Port: 5000  │  │:5432 ││    │
│  │  └──────────────┘  └──────────────┘  └──────┘│    │
│  │         │                  │              │    │    │
│  └─────────┼──────────────────┼──────────────┼────┘    │
│            │                  │              │         │
└────────────┼──────────────────┼──────────────┼─────────┘
             │                  │              │
        Port 3000          Port 5000      Port 5432
             │                  │              │
             └──────────────────┴──────────────┘
                         Exposed to Host
```

## Technology Stack Layers

```
┌─────────────────────────────────────────────────────────┐
│                    PRESENTATION LAYER                    │
│                                                          │
│  React.js • React Router • Axios • Custom CSS           │
└─────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────┐
│                    APPLICATION LAYER                     │
│                                                          │
│  Express.js • JWT • bcrypt • express-validator          │
│  Helmet • CORS • Rate Limiting • Morgan                 │
└─────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────┐
│                      DATA LAYER                          │
│                                                          │
│  Sequelize ORM • PostgreSQL • Connection Pooling        │
└─────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────┐
│                   INFRASTRUCTURE LAYER                   │
│                                                          │
│  Docker • Docker Compose • Nginx • Node.js Runtime      │
└─────────────────────────────────────────────────────────┘
```

## Scalability Architecture (Future)

```
                    ┌─────────────────┐
                    │  Load Balancer  │
                    │   (Nginx/ELB)   │
                    └────────┬────────┘
                             │
        ┌────────────────────┼────────────────────┐
        │                    │                    │
   ┌────▼────┐         ┌────▼────┐         ┌────▼────┐
   │ Server 1│         │ Server 2│         │ Server 3│
   └────┬────┘         └────┬────┘         └────┬────┘
        │                    │                    │
        └────────────────────┼────────────────────┘
                             │
                    ┌────────┴────────┐
                    │                 │
            ┌───────▼──────┐   ┌─────▼──────┐
            │    Redis     │   │  Primary   │
            │    Cache     │   │  Database  │
            └──────────────┘   └─────┬──────┘
                                     │
                              ┌──────┴──────┐
                              │             │
                       ┌──────▼─────┐ ┌────▼──────┐
                       │  Replica 1 │ │ Replica 2 │
                       │   (Read)   │ │  (Read)   │
                       └────────────┘ └───────────┘
```

This architecture document provides a comprehensive visual understanding of how the entire system works together!
