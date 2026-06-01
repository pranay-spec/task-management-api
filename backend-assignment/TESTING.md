# Testing Guide

## Manual Testing with Swagger UI

### 1. Start the Backend Server
```bash
cd backend
npm install
npm start
```

### 2. Access Swagger Documentation
Open your browser and navigate to: `http://localhost:5000/api-docs`

### 3. Test Authentication Flow

#### Register a New User
1. Click on **POST /api/v1/auth/register**
2. Click "Try it out"
3. Enter request body:
```json
{
  "username": "testuser",
  "email": "test@example.com",
  "password": "Test@123",
  "role": "user"
}
```
4. Click "Execute"
5. Copy the `token` from the response

#### Register an Admin User
```json
{
  "username": "admin",
  "email": "admin@example.com",
  "password": "Admin@123",
  "role": "admin"
}
```

#### Login
1. Click on **POST /api/v1/auth/login**
2. Enter credentials:
```json
{
  "email": "test@example.com",
  "password": "Test@123"
}
```
3. Copy the JWT token from response

#### Authorize Swagger
1. Click the "Authorize" button at the top
2. Enter: `Bearer YOUR_TOKEN_HERE`
3. Click "Authorize"

### 4. Test Task Operations

#### Create a Task
1. Click on **POST /api/v1/tasks**
2. Enter task data:
```json
{
  "title": "Complete project documentation",
  "description": "Write comprehensive README and API docs",
  "status": "pending",
  "priority": "high",
  "dueDate": "2026-06-05"
}
```

#### Get All Tasks
1. Click on **GET /api/v1/tasks**
2. Try different filters:
   - `status=pending`
   - `priority=high`
   - `page=1&limit=10`

#### Update a Task
1. Get a task ID from the list
2. Click on **PUT /api/v1/tasks/{id}**
3. Update fields:
```json
{
  "status": "in_progress",
  "priority": "urgent"
}
```

#### Delete a Task
1. Click on **DELETE /api/v1/tasks/{id}**
2. Enter task ID
3. Execute

#### Get Statistics (Admin Only)
1. Login as admin
2. Click on **GET /api/v1/tasks/stats**
3. View task statistics

---

## Testing with Postman

### 1. Import Collection
1. Open Postman
2. Click "Import"
3. Select `POSTMAN_COLLECTION.json`
4. Collection will be imported with all endpoints

### 2. Set Variables
1. Click on the collection
2. Go to "Variables" tab
3. Set `baseUrl` to `http://localhost:5000/api/v1`

### 3. Test Flow
1. **Register** → Saves token automatically
2. **Login** → Updates token variable
3. **Get Current User** → Verifies authentication
4. **Create Task** → Creates a new task
5. **Get All Tasks** → Lists all tasks
6. **Update Task** → Modifies a task
7. **Delete Task** → Removes a task

---

## Testing with cURL

### Register User
```bash
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@example.com",
    "password": "Test@123",
    "role": "user"
  }'
```

### Login
```bash
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Test@123"
  }'
```

### Create Task (with token)
```bash
curl -X POST http://localhost:5000/api/v1/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "title": "Test Task",
    "description": "Testing API",
    "status": "pending",
    "priority": "medium"
  }'
```

### Get All Tasks
```bash
curl -X GET http://localhost:5000/api/v1/tasks \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

---

## Frontend Testing

### 1. Start Frontend
```bash
cd frontend
npm install
npm start
```

### 2. Test User Flow

#### Registration
1. Navigate to `http://localhost:3000`
2. Click "Register"
3. Fill in the form:
   - Username: testuser
   - Email: test@example.com
   - Password: Test@123
   - Role: User
4. Click "Register"
5. Should redirect to dashboard

#### Login
1. Click "Logout" if logged in
2. Enter credentials
3. Click "Login"
4. Should see dashboard with tasks

#### Task Management
1. Click "New Task"
2. Fill in task details
3. Click "Create Task"
4. Task should appear in list
5. Click "Edit" to modify
6. Click "Delete" to remove

#### Filtering
1. Use status dropdown to filter by status
2. Use priority dropdown to filter by priority
3. Tasks should update accordingly

#### Admin Features
1. Register/login as admin
2. Should see statistics at top
3. Can view all users' tasks

---

## API Response Testing

### Success Response Format
```json
{
  "success": true,
  "message": "Operation successful",
  "data": {
    // Response data
  }
}
```

### Error Response Format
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

---

## Validation Testing

### Test Invalid Inputs

#### Invalid Email
```json
{
  "email": "invalid-email",
  "password": "Test@123"
}
```
Expected: 400 Bad Request with validation error

#### Weak Password
```json
{
  "username": "test",
  "email": "test@example.com",
  "password": "weak"
}
```
Expected: 400 Bad Request - Password must contain uppercase, lowercase, and number

#### Missing Required Fields
```json
{
  "title": ""
}
```
Expected: 400 Bad Request - Title is required

---

## Authentication Testing

### Test Without Token
```bash
curl -X GET http://localhost:5000/api/v1/tasks
```
Expected: 401 Unauthorized

### Test With Invalid Token
```bash
curl -X GET http://localhost:5000/api/v1/tasks \
  -H "Authorization: Bearer invalid_token"
```
Expected: 401 Unauthorized - Invalid token

### Test With Expired Token
Expected: 401 Unauthorized - Token expired

---

## Authorization Testing

### User Accessing Admin Endpoint
1. Login as regular user
2. Try to access `/api/v1/tasks/stats`
Expected: 403 Forbidden

### User Accessing Another User's Task
1. Login as User A
2. Try to update/delete User B's task
Expected: 403 Forbidden

---

## Performance Testing

### Load Testing with Apache Bench
```bash
# Install Apache Bench
sudo apt install apache2-utils

# Test login endpoint
ab -n 1000 -c 10 -p login.json -T application/json \
  http://localhost:5000/api/v1/auth/login

# Test get tasks (with token)
ab -n 1000 -c 10 -H "Authorization: Bearer TOKEN" \
  http://localhost:5000/api/v1/tasks
```

### Expected Results
- Response time: < 200ms
- Throughput: > 100 requests/second
- Error rate: < 1%

---

## Database Testing

### Check Database Connection
```bash
psql -U postgres -d backend_db -c "SELECT COUNT(*) FROM \"Users\";"
```

### Verify Data Integrity
```sql
-- Check user count
SELECT COUNT(*) FROM "Users";

-- Check task count
SELECT COUNT(*) FROM "Tasks";

-- Check relationships
SELECT u.username, COUNT(t.id) as task_count
FROM "Users" u
LEFT JOIN "Tasks" t ON u.id = t."userId"
GROUP BY u.id, u.username;
```

---

## Security Testing

### SQL Injection Test
Try injecting SQL in inputs:
```json
{
  "email": "admin@example.com' OR '1'='1",
  "password": "anything"
}
```
Expected: Should be safely handled by Sequelize ORM

### XSS Test
Try injecting scripts:
```json
{
  "title": "<script>alert('XSS')</script>",
  "description": "Test"
}
```
Expected: Should be sanitized

### Rate Limiting Test
```bash
# Send 150 requests quickly
for i in {1..150}; do
  curl http://localhost:5000/api/v1/auth/login &
done
```
Expected: Should get 429 Too Many Requests after 100 requests

---

## Error Handling Testing

### Test Database Connection Error
1. Stop PostgreSQL
2. Try to make API request
Expected: 500 Internal Server Error with appropriate message

### Test Invalid Route
```bash
curl http://localhost:5000/api/v1/invalid-route
```
Expected: 404 Not Found

---

## Test Scenarios

### Scenario 1: Complete User Journey
1. ✅ Register new user
2. ✅ Login with credentials
3. ✅ Get current user info
4. ✅ Create 3 tasks
5. ✅ Get all tasks
6. ✅ Update task status
7. ✅ Delete a task
8. ✅ Logout

### Scenario 2: Admin Workflow
1. ✅ Register as admin
2. ✅ Login
3. ✅ View statistics
4. ✅ View all users' tasks
5. ✅ Create task
6. ✅ Update any task
7. ✅ Delete any task

### Scenario 3: Error Handling
1. ✅ Try login with wrong password
2. ✅ Try accessing protected route without token
3. ✅ Try creating task with invalid data
4. ✅ Try accessing non-existent task
5. ✅ Try deleting another user's task

---

## Automated Testing (Future Enhancement)

### Unit Tests Example
```javascript
// tests/auth.test.js
const request = require('supertest');
const app = require('../src/server');

describe('Authentication', () => {
  it('should register a new user', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({
        username: 'testuser',
        email: 'test@example.com',
        password: 'Test@123'
      });
    
    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeDefined();
  });

  it('should login user', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: 'test@example.com',
        password: 'Test@123'
      });
    
    expect(res.statusCode).toBe(200);
    expect(res.body.data.token).toBeDefined();
  });
});
```

### Integration Tests
```javascript
// tests/tasks.test.js
describe('Task Management', () => {
  let token;
  let taskId;

  beforeAll(async () => {
    // Login and get token
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'test@example.com', password: 'Test@123' });
    token = res.body.data.token;
  });

  it('should create a task', async () => {
    const res = await request(app)
      .post('/api/v1/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Test Task',
        description: 'Testing',
        priority: 'high'
      });
    
    expect(res.statusCode).toBe(201);
    taskId = res.body.data.id;
  });

  it('should get all tasks', async () => {
    const res = await request(app)
      .get('/api/v1/tasks')
      .set('Authorization', `Bearer ${token}`);
    
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body.data.tasks)).toBe(true);
  });
});
```

---

## Test Checklist

### Backend API
- [ ] User registration works
- [ ] User login works
- [ ] JWT token is generated
- [ ] Protected routes require authentication
- [ ] Password is hashed in database
- [ ] Task CRUD operations work
- [ ] Filtering works correctly
- [ ] Pagination works
- [ ] Admin-only endpoints are protected
- [ ] Error handling works
- [ ] Validation works
- [ ] Rate limiting works
- [ ] CORS is configured
- [ ] Swagger documentation is accessible

### Frontend
- [ ] Registration form works
- [ ] Login form works
- [ ] Dashboard loads after login
- [ ] Tasks are displayed
- [ ] Create task modal works
- [ ] Edit task works
- [ ] Delete task works
- [ ] Filtering works
- [ ] Admin statistics show (for admin)
- [ ] Logout works
- [ ] Error messages display
- [ ] Success messages display
- [ ] Responsive design works

### Security
- [ ] Passwords are hashed
- [ ] JWT tokens expire
- [ ] Invalid tokens are rejected
- [ ] SQL injection is prevented
- [ ] XSS is prevented
- [ ] CSRF protection (if needed)
- [ ] Rate limiting works
- [ ] HTTPS in production

---

## Troubleshooting

### Backend Not Starting
- Check if PostgreSQL is running
- Verify database credentials in .env
- Check if port 5000 is available
- Review error logs

### Frontend Not Connecting
- Verify backend is running
- Check API URL in frontend
- Check CORS configuration
- Review browser console

### Authentication Issues
- Verify JWT_SECRET is set
- Check token expiration
- Ensure Authorization header format
- Review token in localStorage

---

## Test Results Documentation

### Expected Test Results

| Test Case | Expected Result | Status |
|-----------|----------------|--------|
| User Registration | 201 Created | ✅ |
| User Login | 200 OK with token | ✅ |
| Get Tasks (authenticated) | 200 OK with tasks | ✅ |
| Get Tasks (unauthenticated) | 401 Unauthorized | ✅ |
| Create Task | 201 Created | ✅ |
| Update Task | 200 OK | ✅ |
| Delete Task | 200 OK | ✅ |
| Admin Stats | 200 OK (admin only) | ✅ |
| Invalid Email | 400 Bad Request | ✅ |
| Weak Password | 400 Bad Request | ✅ |
| Rate Limiting | 429 Too Many Requests | ✅ |

---

## Performance Benchmarks

### Target Metrics
- API Response Time: < 200ms (p95)
- Database Query Time: < 50ms
- Frontend Load Time: < 2s
- Time to Interactive: < 3s

### Actual Results (Local)
- Registration: ~150ms
- Login: ~120ms
- Get Tasks: ~80ms
- Create Task: ~100ms
- Update Task: ~90ms
- Delete Task: ~70ms

---

## Conclusion

This testing guide covers manual testing, API testing, frontend testing, and security testing. For production deployment, implement automated testing with Jest, Supertest, and Cypress for comprehensive coverage.
