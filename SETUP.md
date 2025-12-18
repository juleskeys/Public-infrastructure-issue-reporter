# Setup Guide

## Quick Start

### 1. Install Dependencies

**Backend:**
```bash
npm install
```

**Frontend:**
```bash
cd frontend
npm install
cd ..
```

### 2. Database Setup

**Option A: Using MySQL directly**

1. Make sure MySQL is running
2. Update `.env` file with your database credentials
3. Run the initialization script:
   ```bash
   npm run init-db
   ```

**Option B: Using Docker Compose**

1. Start MySQL container:
   ```bash
   docker-compose up -d mysql
   ```
2. Wait for MySQL to be ready (about 10-15 seconds)
3. Run the initialization script:
   ```bash
   npm run init-db
   ```

### 3. Environment Configuration

Create a `.env` file in the root directory:

```env
PORT=5000
NODE_ENV=development

DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=infrastructure_issues
DB_PORT=3306

JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRE=7d

UPLOAD_DIR=./uploads
MAX_FILE_SIZE=5242880
```

### 4. Start Development Servers

**Terminal 1 - Backend:**
```bash
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

### 5. Access the Application

- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- API Health Check: http://localhost:5000/api/health

## Test Users

After running `npm run init-db`, you can login with:

- **Admin**: admin@test.com / password123
- **Authority**: authority@test.com / password123
- **Citizen**: citizen@test.com / password123

## Docker Deployment

To run everything with Docker:

```bash
docker-compose up -d
```

This will start:
- MySQL database
- Backend API server
- Frontend web server

Access the application at http://localhost:3000

## Troubleshooting

### Database Connection Issues

1. Verify MySQL is running:
   ```bash
   mysql -u root -p
   ```

2. Check your `.env` file has correct credentials

3. Test connection:
   ```bash
   node -e "require('./backend/config/database').testConnection()"
   ```

### Port Already in Use

If port 5000 or 3000 is already in use:

1. Change `PORT` in `.env` for backend
2. Update `vite.config.js` for frontend port
3. Update proxy settings in `frontend/vite.config.js` if backend port changes

### File Upload Issues

1. Ensure `uploads` directory exists:
   ```bash
   mkdir uploads
   ```

2. Check file permissions on the `uploads` directory

## Production Deployment

1. Set `NODE_ENV=production` in `.env`
2. Build frontend:
   ```bash
   cd frontend
   npm run build
   ```
3. Use Docker Compose for production deployment
4. Update JWT_SECRET to a strong random string
5. Configure proper database credentials
6. Set up reverse proxy (nginx) for production

