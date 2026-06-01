# Deployment Guide

This guide covers multiple deployment options for the Task Management API.

## Table of Contents
1. [Local Development](#local-development)
2. [Docker Deployment](#docker-deployment)
3. [Heroku Deployment](#heroku-deployment)
4. [AWS Deployment](#aws-deployment)
5. [DigitalOcean Deployment](#digitalocean-deployment)

---

## Local Development

### Prerequisites
- Node.js v14+
- PostgreSQL v12+
- npm or yarn

### Backend Setup
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your database credentials
npm start
```

### Frontend Setup
```bash
cd frontend
npm install
npm start
```

---

## Docker Deployment

### Prerequisites
- Docker
- Docker Compose

### Quick Start
```bash
# Build and start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down

# Stop and remove volumes
docker-compose down -v
```

### Services
- **PostgreSQL**: `localhost:5432`
- **Backend API**: `http://localhost:5000`
- **Frontend**: `http://localhost:3000`
- **API Docs**: `http://localhost:5000/api-docs`

### Production Docker Build
```bash
# Build images
docker-compose build

# Push to registry
docker tag task-api:latest your-registry/task-api:latest
docker push your-registry/task-api:latest
```

---

## Heroku Deployment

### Prerequisites
- Heroku CLI installed
- Heroku account

### Backend Deployment

1. **Create Heroku App**
```bash
cd backend
heroku create your-app-name
```

2. **Add PostgreSQL**
```bash
heroku addons:create heroku-postgresql:hobby-dev
```

3. **Set Environment Variables**
```bash
heroku config:set NODE_ENV=production
heroku config:set JWT_SECRET=your_super_secret_jwt_key
heroku config:set JWT_EXPIRE=7d
heroku config:set CORS_ORIGIN=https://your-frontend-url.com
```

4. **Create Procfile**
```bash
echo "web: npm start" > Procfile
```

5. **Deploy**
```bash
git init
git add .
git commit -m "Initial commit"
heroku git:remote -a your-app-name
git push heroku main
```

6. **Open App**
```bash
heroku open
heroku logs --tail
```

### Frontend Deployment (Vercel/Netlify)

**Vercel:**
```bash
cd frontend
npm install -g vercel
vercel
```

**Netlify:**
```bash
cd frontend
npm run build
# Drag and drop 'build' folder to Netlify
```

---

## AWS Deployment

### Option 1: AWS Elastic Beanstalk

1. **Install EB CLI**
```bash
pip install awsebcli
```

2. **Initialize EB**
```bash
cd backend
eb init -p node.js-18 task-management-api
```

3. **Create Environment**
```bash
eb create production-env
```

4. **Configure Environment Variables**
```bash
eb setenv NODE_ENV=production JWT_SECRET=your_secret
```

5. **Deploy**
```bash
eb deploy
```

### Option 2: AWS EC2

1. **Launch EC2 Instance**
   - Ubuntu 22.04 LTS
   - t2.micro or larger
   - Security group: Allow ports 22, 80, 443, 5000

2. **Connect to Instance**
```bash
ssh -i your-key.pem ubuntu@your-ec2-ip
```

3. **Install Dependencies**
```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install PostgreSQL
sudo apt install -y postgresql postgresql-contrib

# Install Nginx
sudo apt install -y nginx

# Install PM2
sudo npm install -g pm2
```

4. **Setup PostgreSQL**
```bash
sudo -u postgres psql
CREATE DATABASE backend_db;
CREATE USER dbuser WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE backend_db TO dbuser;
\q
```

5. **Clone and Setup Application**
```bash
git clone your-repo-url
cd backend-assignment/backend
npm install
cp .env.example .env
nano .env  # Edit with your settings
```

6. **Start with PM2**
```bash
pm2 start src/server.js --name task-api
pm2 startup
pm2 save
```

7. **Configure Nginx**
```bash
sudo nano /etc/nginx/sites-available/task-api
```

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/task-api /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

8. **Setup SSL with Let's Encrypt**
```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

### Option 3: AWS ECS (Docker)

1. **Create ECR Repository**
```bash
aws ecr create-repository --repository-name task-api
```

2. **Build and Push Docker Image**
```bash
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin your-account-id.dkr.ecr.us-east-1.amazonaws.com
docker build -t task-api .
docker tag task-api:latest your-account-id.dkr.ecr.us-east-1.amazonaws.com/task-api:latest
docker push your-account-id.dkr.ecr.us-east-1.amazonaws.com/task-api:latest
```

3. **Create ECS Cluster and Service**
   - Use AWS Console or CLI
   - Configure task definition
   - Set up load balancer
   - Configure auto-scaling

---

## DigitalOcean Deployment

### Option 1: App Platform

1. **Connect Repository**
   - Go to DigitalOcean App Platform
   - Connect your GitHub repository

2. **Configure Backend**
   - Detect Node.js
   - Set build command: `npm install`
   - Set run command: `npm start`
   - Add environment variables

3. **Add Database**
   - Add PostgreSQL database component
   - Connection string auto-configured

4. **Deploy**
   - Click "Deploy"
   - Get deployment URL

### Option 2: Droplet

1. **Create Droplet**
   - Ubuntu 22.04
   - Basic plan ($6/month)
   - Add SSH key

2. **Follow EC2 Setup Steps**
   - Same as AWS EC2 instructions above

---

## Environment Variables for Production

### Backend
```env
NODE_ENV=production
PORT=5000

# Database
DB_HOST=your-db-host
DB_PORT=5432
DB_NAME=backend_db
DB_USER=your-db-user
DB_PASSWORD=your-secure-password

# JWT
JWT_SECRET=your-super-secret-jwt-key-min-32-chars
JWT_EXPIRE=7d

# CORS
CORS_ORIGIN=https://your-frontend-domain.com
```

### Frontend
Update `src/services/api.js`:
```javascript
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api/v1';
```

Set environment variable:
```env
REACT_APP_API_URL=https://your-backend-domain.com/api/v1
```

---

## Database Migration

### Backup
```bash
pg_dump -U postgres backend_db > backup.sql
```

### Restore
```bash
psql -U postgres backend_db < backup.sql
```

### Cloud Database Options
- **AWS RDS**: Managed PostgreSQL
- **Heroku Postgres**: Easy setup
- **DigitalOcean Managed Database**: Simple and affordable
- **ElephantSQL**: Free tier available

---

## Monitoring Setup

### PM2 Monitoring
```bash
pm2 install pm2-logrotate
pm2 set pm2-logrotate:max_size 10M
pm2 set pm2-logrotate:retain 7
```

### Application Monitoring
- **New Relic**: Full APM
- **DataDog**: Infrastructure + APM
- **Sentry**: Error tracking
- **LogRocket**: Session replay

---

## CI/CD Pipeline

### GitHub Actions Example

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v2
      
      - name: Setup Node.js
        uses: actions/setup-node@v2
        with:
          node-version: '18'
      
      - name: Install dependencies
        run: |
          cd backend
          npm ci
      
      - name: Run tests
        run: |
          cd backend
          npm test
      
      - name: Deploy to Heroku
        uses: akhileshns/heroku-deploy@v3.12.12
        with:
          heroku_api_key: ${{secrets.HEROKU_API_KEY}}
          heroku_app_name: "your-app-name"
          heroku_email: "your-email@example.com"
```

---

## Performance Optimization

### 1. Enable Compression
Already implemented in `server.js`

### 2. Use CDN
- CloudFlare (Free)
- AWS CloudFront
- Fastly

### 3. Database Connection Pooling
Already configured in `database.js`

### 4. Caching
Add Redis:
```bash
# Heroku
heroku addons:create heroku-redis:hobby-dev

# Docker
# Add to docker-compose.yml
redis:
  image: redis:alpine
  ports:
    - "6379:6379"
```

---

## Security Checklist

- [ ] Change default JWT_SECRET
- [ ] Use strong database passwords
- [ ] Enable HTTPS/SSL
- [ ] Set secure CORS origins
- [ ] Enable rate limiting
- [ ] Keep dependencies updated
- [ ] Use environment variables for secrets
- [ ] Enable database backups
- [ ] Set up monitoring and alerts
- [ ] Use security headers (Helmet)
- [ ] Implement input validation
- [ ] Use prepared statements (Sequelize ORM)

---

## Troubleshooting

### Database Connection Issues
```bash
# Check PostgreSQL status
sudo systemctl status postgresql

# Check connection
psql -U postgres -h localhost -d backend_db

# View logs
sudo tail -f /var/log/postgresql/postgresql-*.log
```

### Application Errors
```bash
# PM2 logs
pm2 logs task-api

# Check process status
pm2 status

# Restart application
pm2 restart task-api
```

### Nginx Issues
```bash
# Test configuration
sudo nginx -t

# View error logs
sudo tail -f /var/log/nginx/error.log

# Restart Nginx
sudo systemctl restart nginx
```

---

## Cost Estimation

### Heroku
- Hobby: $7/month (backend) + $9/month (database) = **$16/month**
- Production: $25/month (backend) + $50/month (database) = **$75/month**

### AWS
- t2.micro EC2: $8.50/month
- RDS db.t3.micro: $15/month
- Total: **~$25/month**

### DigitalOcean
- Basic Droplet: $6/month
- Managed Database: $15/month
- Total: **$21/month**

### Free Tier Options
- **Backend**: Render.com (Free tier)
- **Frontend**: Vercel/Netlify (Free)
- **Database**: ElephantSQL (Free 20MB)
- **Total**: **$0/month** (with limitations)

---

## Support

For deployment issues:
1. Check application logs
2. Verify environment variables
3. Test database connection
4. Check firewall/security groups
5. Review API documentation

---

## Next Steps

After deployment:
1. Set up monitoring
2. Configure backups
3. Implement CI/CD
4. Add custom domain
5. Set up SSL certificate
6. Configure auto-scaling
7. Implement caching
8. Add logging service
