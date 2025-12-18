# Troubleshooting Guide

## Registration Not Working

### Common Issues and Solutions

#### 1. **CORS Errors**
**Symptoms:** Browser console shows CORS errors
**Solution:** 
- Ensure backend server is running on port 5000
- Check `server.js` has CORS configured for `http://localhost:3000` and `http://localhost:5173`
- Verify frontend is using Vite proxy or correct API URL

#### 2. **Network Errors**
**Symptoms:** "Network Error" or "Failed to fetch"
**Solution:**
- Check if backend server is running: `npm run dev` (in root directory)
- Verify backend is accessible: Visit `http://localhost:5000/api/health`
- Check firewall/antivirus isn't blocking connections

#### 3. **Database Connection Errors**
**Symptoms:** "Database connection failed" in server logs
**Solution:**
- Verify MySQL is running
- Check `.env` file has correct database credentials
- Test connection: `npm run init-db`
- Ensure database exists: `mysql -u root -p` then `SHOW DATABASES;`

#### 4. **Validation Errors**
**Symptoms:** "Please provide a valid email" or "Password must be at least 6 characters"
**Solution:**
- These are expected validation messages
- Ensure email format is valid (e.g., `user@example.com`)
- Password must be at least 6 characters
- Name field cannot be empty

#### 5. **Duplicate Email Error**
**Symptoms:** "User with this email already exists"
**Solution:**
- Use a different email address
- Or delete existing user from database

#### 6. **JWT Secret Missing**
**Symptoms:** "Invalid token" errors after registration
**Solution:**
- Add `JWT_SECRET` to `.env` file
- Or use default (not recommended for production)

### Step-by-Step Debugging

1. **Check Backend Logs**
   ```bash
   # In backend terminal
   npm run dev
   # Look for error messages
   ```

2. **Check Frontend Console**
   - Open browser DevTools (F12)
   - Check Console tab for errors
   - Check Network tab for failed requests

3. **Test API Directly**
   ```bash
   # Test registration endpoint
   curl -X POST http://localhost:5000/api/auth/register \
     -H "Content-Type: application/json" \
     -d '{"name":"Test User","email":"test@example.com","password":"password123"}'
   ```

4. **Verify Database**
   ```bash
   # Connect to MySQL
   mysql -u root -p
   
   # Check database exists
   USE infrastructure_issues;
   
   # Check users table
   SELECT * FROM users;
   ```

### Frontend-Backend Connection Issues

#### Issue: Frontend can't reach backend
**Check:**
1. Backend is running on port 5000
2. Frontend proxy is configured in `vite.config.js`
3. No firewall blocking localhost connections

#### Issue: CORS errors
**Fix:** Update `server.js` CORS configuration:
```javascript
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:5173'],
  credentials: true,
}));
```

### Database Issues

#### Issue: "Access denied for user"
**Solution:**
- Update `.env` with correct MySQL credentials
- Check `database/init.js` has same credentials
- Verify MySQL user has proper permissions

#### Issue: "Table doesn't exist"
**Solution:**
```bash
# Run database initialization
npm run init-db
```

### Environment Variables

Ensure `.env` file exists in root directory:
```env
PORT=5000
NODE_ENV=development
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=mine1234
DB_NAME=infrastructure_issues
DB_PORT=3306
JWT_SECRET=your_secret_key_here
JWT_EXPIRE=7d
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=5242880
```

### Common Error Messages

| Error Message | Cause | Solution |
|--------------|-------|----------|
| "Access denied. No token provided." | Not logged in | Login first |
| "Invalid email or password" | Wrong credentials | Check email/password |
| "User with this email already exists" | Duplicate registration | Use different email |
| "Database connection failed" | MySQL not running | Start MySQL service |
| "Route not found" | Wrong API endpoint | Check API route |
| "Network Error" | Backend not running | Start backend server |

### Testing Registration Flow

1. **Start Backend:**
   ```bash
   npm run dev
   ```

2. **Start Frontend:**
   ```bash
   cd frontend
   npm run dev
   ```

3. **Test Registration:**
   - Open `http://localhost:3000` or `http://localhost:5173`
   - Click "Register"
   - Fill form with:
     - Name: Test User
     - Email: test@example.com
     - Password: password123
     - Confirm Password: password123
   - Click "Register"
   - Should redirect to dashboard

### Still Having Issues?

1. Check all console logs (browser and terminal)
2. Verify all dependencies installed: `npm install` and `cd frontend && npm install`
3. Clear browser cache and localStorage
4. Restart both frontend and backend servers
5. Check MySQL is running and accessible

