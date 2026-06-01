# Task Management API - Full Stack Application

A scalable REST API with JWT authentication, role-based access control, and a React frontend for task management.

## 🚀 Features

### Backend
- ✅ User registration & login with JWT authentication
- ✅ Password hashing using bcrypt
- ✅ Role-based access control (User & Admin)
- ✅ CRUD operations for tasks
- ✅ API versioning (v1)
- ✅ Input validation & sanitization
- ✅ Error handling middleware
- ✅ Rate limiting for API protection
- ✅ Security headers with Helmet
- ✅ CORS configuration
- ✅ Swagger API documentation
- ✅ PostgreSQL database with Sequelize ORM
- ✅ Pagination support
- ✅ Task filtering by status and priority

### Frontend
- ✅ React.js with React Router
- ✅ User registration & login UI
- ✅ Protected dashboard with JWT
- ✅ Task CRUD operations
- ✅ Task filtering
- ✅ Admin statistics view
- ✅ Responsive design
- ✅ Error/success notifications

## 📋 Tech Stack

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: PostgreSQL
- **ORM**: Sequelize
- **Authentication**: JWT (jsonwebtoken)
- **Password Hashing**: bcryptjs
- **Validation**: express-validator
- **Security**: Helmet, CORS, express-rate-limit
- **Documentation**: Swagger (swagger-jsdoc, swagger-ui-express)

### Frontend
- **Framework**: React.js
- **Routing**: React Router v6
- **HTTP Client**: Axios
- **Styling**: Custom CSS

## 🗄️ Database Schema

### Users Table
```sql
- id (UUID, Primary Key)
- username (String, Unique)
- email (String, Unique)
- password (String, Hashed)
- role (Enum: 'user', 'admin')
- isActive (Boolean)
- createdAt (Timestamp)
- updatedAt (Timestamp)
```

### Tasks Table
```sql
- id (UUID, Primary Key)
- title (String)
- description (Text)
- status (Enum: 'pending', 'in_progress', 'completed', 'cancelled')
- priority (Enum: 'low', 'medium', 'high', 'urgent')
- dueDate (Date)
- userId (UUID, Foreign Key -> Users.id)
- createdAt (Timestamp)
- updatedAt (Timestamp)
```

**Relationships**: One User has Many Tasks (One-to-Many)

## 🛠️ Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables:
```bash
cp .env.example .env
```

Edit `.env` file with your database credentials:
```env
PORT=5000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=5432
DB_NAME=backend_db
DB_USER=postgres
DB_PASSWORD=your_password

JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRE=7d

CORS_ORIGIN=http://localhost:3000
```

4. Create PostgreSQL database:
```sql
CREATE DATABASE backend_db;
```

5. Start the server:
```bash
npm start
# or for development with auto-reload
npm run dev
```

Backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

Frontend will run on `http://localhost:3000`

## 📚 API Documentation

### Swagger Documentation
Access interactive API documentation at: `http://localhost:5000/api-docs`

### API Endpoints

#### Authentication Endpoints

**POST** `/api/v1/auth/register`
- Register a new user
- Body: `{ username, email, password, role? }`
- Returns: User object and JWT token

**POST** `/api/v1/auth/login`
- Login user
- Body: `{ email, password }`
- Returns: User object and JWT token

**GET** `/api/v1/auth/me`
- Get current user
- Headers: `Authorization: Bearer <token>`
- Returns: Current user data

#### Task Endpoints (Protected)

**GET** `/api/v1/tasks`
- Get all tasks (filtered by user role)
- Query params: `status`, `priority`, `page`, `limit`
- Headers: `Authorization: Bearer <token>`

**GET** `/api/v1/tasks/:id`
- Get single task
- Headers: `Authorization: Bearer <token>`

**POST** `/api/v1/tasks`
- Create new task
- Body: `{ title, description?, status?, priority?, dueDate? }`
- Headers: `Authorization: Bearer <token>`

**PUT** `/api/v1/tasks/:id`
- Update task
- Body: `{ title?, description?, status?, priority?, dueDate? }`
- Headers: `Authorization: Bearer <token>`

**DELETE** `/api/v1/tasks/:id`
- Delete task
- Headers: `Authorization: Bearer <token>`

**GET** `/api/v1/tasks/stats` (Admin only)
- Get task statistics
- Headers: `Authorization: Bearer <token>`

## 🔐 Security Features

1. **Password Security**
   - Passwords hashed using bcrypt with salt rounds
   - Passwords never returned in API responses

2. **JWT Authentication**
   - Secure token generation and verification
   - Token expiration handling
   - Automatic token refresh on frontend

3. **Input Validation**
   - express-validator for request validation
   - SQL injection prevention via Sequelize ORM
   - XSS protection through input sanitization

4. **Security Headers**
   - Helmet.js for security headers
   - CORS configuration
   - Rate limiting to prevent abuse

5. **Role-Based Access Control**
   - User role verification middleware
   - Admin-only endpoints protection
   - Resource ownership validation

## 📈 Scalability Considerations

### Current Implementation
1. **Modular Architecture**: Separated concerns (routes, controllers, models, middleware)
2. **Database Indexing**: Indexes on frequently queried fields (userId, status)
3. **Connection Pooling**: PostgreSQL connection pool configuration
4. **API Versioning**: Versioned endpoints for backward compatibility
5. **Pagination**: Implemented for list endpoints to handle large datasets

### Future Enhancements

1. **Microservices Architecture**
   - Separate authentication service
   - Task management service
   - Notification service
   - API Gateway for routing

2. **Caching Layer**
   - Redis for session management
   - Cache frequently accessed data
   - Reduce database load

3. **Load Balancing**
   - Horizontal scaling with multiple server instances
   - Nginx or AWS ELB for load distribution
   - Session persistence across instances

4. **Database Optimization**
   - Read replicas for query distribution
   - Database sharding for large datasets
   - Query optimization and indexing

5. **Message Queue**
   - RabbitMQ or AWS SQS for async operations
   - Background job processing
   - Email notifications

6. **Monitoring & Logging**
   - Centralized logging (ELK stack)
   - Application performance monitoring (New Relic, DataDog)
   - Error tracking (Sentry)

7. **Containerization & Orchestration**
   - Docker containers for consistent deployment
   - Kubernetes for container orchestration
   - Auto-scaling based on load

8. **CDN & Static Assets**
   - CloudFront or Cloudflare for frontend
   - S3 for static file storage
   - Image optimization

## 🧪 Testing

### Manual Testing
1. Use Swagger UI at `/api-docs`
2. Use Postman collection (see `postman_collection.json`)
3. Test frontend at `http://localhost:3000`

### Demo Credentials
After creating users via registration or seeding:
- **Admin**: admin@example.com / Admin@123
- **User**: user@example.com / User@123

## 📦 Project Structure

```
backend-assignment/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── database.js
│   │   │   └── swagger.js
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   └── taskController.js
│   │   ├── middleware/
│   │   │   ├── auth.js
│   │   │   ├── errorHandler.js
│   │   │   └── validator.js
│   │   ├── models/
│   │   │   ├── User.js
│   │   │   ├── Task.js
│   │   │   └── index.js
│   │   ├── routes/
│   │   │   ├── authRoutes.js
│   │   │   └── taskRoutes.js
│   │   └── server.js
│   ├── .env
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── Login.js
│   │   │   ├── Register.js
│   │   │   ├── Dashboard.js
│   │   │   └── TaskForm.js
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.js
│   │   ├── index.js
│   │   └── index.css
│   └── package.json
└── README.md
```

## 🚀 Deployment

### Backend Deployment Options
1. **Heroku**: Easy deployment with PostgreSQL addon
2. **AWS EC2**: Full control with custom configuration
3. **AWS Elastic Beanstalk**: Managed deployment
4. **DigitalOcean**: Simple VPS deployment
5. **Docker**: Containerized deployment

### Frontend Deployment Options
1. **Vercel**: Optimized for React apps
2. **Netlify**: Simple static hosting
3. **AWS S3 + CloudFront**: Scalable static hosting
4. **GitHub Pages**: Free hosting for static sites

### Environment Variables for Production
- Change `JWT_SECRET` to a strong random string
- Set `NODE_ENV=production`
- Use production database credentials
- Configure proper CORS origins
- Enable HTTPS

## 📝 API Response Format

### Success Response
```json
{
  "success": true,
  "message": "Operation successful",
  "data": { ... }
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error message",
  "errors": [ ... ]
}
```

## 🤝 Contributing

This is a project assignment. For production use, consider:
- Adding comprehensive unit and integration tests
- Implementing CI/CD pipeline
- Adding more robust error handling
- Implementing refresh tokens
- Adding email verification
- Implementing password reset functionality

## 📄 License

MIT License - Feel free to use this project for learning and development.

## 👨‍💻 Author

Created as part of Backend Developer Intern assignment for Primetrade.ai

## 📞 Support

For issues or questions, please create an issue in the GitHub repository.
