# Quick Start Guide

Get the application running in 5 minutes!

## Prerequisites

- Node.js v14+ installed
- PostgreSQL v12+ installed and running
- Git (optional)

## Option 1: Quick Setup (Recommended)

### Step 1: Setup Backend

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Edit .env with your database credentials (use any text editor)
# Default values should work if you have PostgreSQL running locally
```

### Step 2: Create Database

```bash
# Open PostgreSQL command line
psql -U postgres

# Create database
CREATE DATABASE backend_db;

# Exit
\q
```

### Step 3: Start Backend

```bash
# Still in backend directory
npm start
```

You should see:
```
✅ Database connected successfully
✅ Database models synchronized
🚀 Server running in development mode on port 5000
📚 API Documentation available at http://localhost:5000/api-docs
```

### Step 4: Setup Frontend (New Terminal)

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start development server
npm start
```

Browser should automatically open to `http://localhost:3000`

## Option 2: Docker Setup (Easiest)

### Prerequisites
- Docker and Docker Compose installed

### One Command Setup

```bash
# From project root
docker-compose up -d
```

That's it! Everything is running:
- Backend: http://localhost:5000
- Frontend: http://localhost:3000
- Database: localhost:5432
- API Docs: http://localhost:5000/api-docs

## Testing the Application

### 1. Open Frontend
Navigate to: `http://localhost:3000`

### 2. Register a New User
- Click "Register"
- Fill in the form:
  - Username: `testuser`
  - Email: `test@example.com`
  - Password: `Test@123` (must have uppercase, lowercase, and number)
  - Role: `User` or `Admin`
- Click "Register"

### 3. You're In!
You should now see the dashboard where you can:
- Create tasks
- View tasks
- Edit tasks
- Delete tasks
- Filter by status and priority

### 4. Test API Documentation
Navigate to: `http://localhost:5000/api-docs`

Try the interactive API documentation!

## Quick Test with Demo Data

### Create Some Tasks

1. Click "New Task"
2. Create a few tasks with different priorities and statuses
3. Try filtering them
4. Edit and delete tasks

### Test Admin Features

1. Logout
2. Register as admin (role: admin)
3. Login
4. You'll see statistics at the top of the dashboard

## API Testing

### Using Swagger UI
1. Go to `http://localhost:5000/api-docs`
2. Click "Authorize" button
3. Login via `/auth/login` endpoint
4. Copy the token from response
5. Paste in authorization: `Bearer YOUR_TOKEN`
6. Now you can test all endpoints!

### Using Postman
1. Import `POSTMAN_COLLECTION.json`
2. Set baseUrl variable to `http://localhost:5000/api/v1`
3. Run the requests in order

## Common Issues & Solutions

### Issue: "Database connection failed"
**Solution**: 
- Make sure PostgreSQL is running
- Check database credentials in `.env`
- Verify database exists: `psql -U postgres -l`

### Issue: "Port 5000 already in use"
**Solution**:
- Change PORT in `.env` to another port (e.g., 5001)
- Or stop the process using port 5000

### Issue: "Cannot connect to backend"
**Solution**:
- Verify backend is running on port 5000
- Check `http://localhost:5000/health`
- Review backend console for errors

### Issue: Frontend shows CORS error
**Solution**:
- Verify CORS_ORIGIN in backend `.env` is `http://localhost:3000`
- Restart backend server

## Default Configuration

### Backend
- Port: 5000
- Database: backend_db
- JWT Expiry: 7 days

### Frontend
- Port: 3000
- API URL: http://localhost:5000/api/v1

### Database
- Host: localhost
- Port: 5432
- Database: backend_db
- User: postgres
- Password: postgres (change in .env)

## Next Steps

1. ✅ Application is running
2. 📖 Read [README.md](README.md) for detailed documentation
3. 🧪 Check [TESTING.md](TESTING.md) for testing guide
4. 🚀 See [DEPLOYMENT.md](DEPLOYMENT.md) for deployment options
5. 📈 Review [SCALABILITY.md](SCALABILITY.md) for scaling strategies

## Project Structure

```
backend-assignment/
├── backend/              # Node.js/Express API
│   ├── src/
│   │   ├── config/      # Database & Swagger config
│   │   ├── controllers/ # Business logic
│   │   ├── middleware/  # Auth, validation, errors
│   │   ├── models/      # Database models
│   │   ├── routes/      # API routes
│   │   └── server.js    # Entry point
│   ├── .env             # Environment variables
│   └── package.json
│
├── frontend/            # React application
│   ├── src/
│   │   ├── components/  # React components
│   │   ├── services/    # API service
│   │   ├── App.js
│   │   └── index.js
│   └── package.json
│
├── README.md            # Main documentation
├── QUICKSTART.md        # This file
├── TESTING.md           # Testing guide
├── DEPLOYMENT.md        # Deployment guide
├── SCALABILITY.md       # Scalability notes
└── docker-compose.yml   # Docker setup
```

## Key Features

✅ JWT Authentication
✅ Role-Based Access Control (User/Admin)
✅ Password Hashing (bcrypt)
✅ Input Validation
✅ Error Handling
✅ API Documentation (Swagger)
✅ CRUD Operations
✅ Filtering & Pagination
✅ Security Headers
✅ Rate Limiting
✅ CORS Configuration
✅ Responsive UI
✅ Docker Support

## API Endpoints

### Authentication
- POST `/api/v1/auth/register` - Register user
- POST `/api/v1/auth/login` - Login user
- GET `/api/v1/auth/me` - Get current user

### Tasks (Protected)
- GET `/api/v1/tasks` - Get all tasks
- POST `/api/v1/tasks` - Create task
- GET `/api/v1/tasks/:id` - Get single task
- PUT `/api/v1/tasks/:id` - Update task
- DELETE `/api/v1/tasks/:id` - Delete task
- GET `/api/v1/tasks/stats` - Get statistics (Admin only)

## Tech Stack

**Backend:**
- Node.js + Express.js
- PostgreSQL + Sequelize ORM
- JWT for authentication
- bcrypt for password hashing
- Swagger for API docs

**Frontend:**
- React.js
- React Router
- Axios
- Custom CSS

## Support

If you encounter any issues:

1. Check the console logs (both backend and frontend)
2. Verify all prerequisites are installed
3. Review the error messages
4. Check the documentation files
5. Ensure database is running and accessible

## Development Tips

### Backend Development
```bash
# Use nodemon for auto-reload
npm install -g nodemon
nodemon src/server.js
```

### Frontend Development
```bash
# React hot-reload is enabled by default
# Just save files and see changes instantly
```

### Database Management
```bash
# View all users
psql -U postgres -d backend_db -c 'SELECT * FROM "Users";'

# View all tasks
psql -U postgres -d backend_db -c 'SELECT * FROM "Tasks";'

# Reset database
psql -U postgres -d backend_db -c 'DROP SCHEMA public CASCADE; CREATE SCHEMA public;'
# Then restart backend to recreate tables
```

## Stopping the Application

### Manual Setup
```bash
# Stop backend: Ctrl+C in backend terminal
# Stop frontend: Ctrl+C in frontend terminal
```

### Docker Setup
```bash
docker-compose down
```

## Congratulations! 🎉

You now have a fully functional task management application with:
- Secure authentication
- Role-based access control
- RESTful API
- Interactive UI
- API documentation

Happy coding! 🚀
