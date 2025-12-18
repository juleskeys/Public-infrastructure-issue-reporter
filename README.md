# Public Infrastructure Issue Reporter

A web-based system for reporting and managing public infrastructure issues. Citizens can report issues with photos and location data, while authorities and admins can manage, assign, and track the resolution of these issues.

## Features

- **User Roles:**
  - **Citizen**: Register, login, report issues with photos and location, track issue status
  - **Authority**: View assigned issues, update status (Pending → In Progress → Resolved)
  - **Admin**: View all issues, assign issues to authorities, view analytics and generate reports

- **Key Functionalities:**
  - User authentication and authorization (JWT-based)
  - Issue reporting with image upload
  - Location tracking (latitude/longitude)
  - Issue status management
  - Assignment workflow
  - Dashboard with statistics
  - RESTful API design

## Tech Stack

### Backend
- Node.js
- Express.js
- MySQL
- JWT for authentication
- Multer for file uploads
- Bcrypt for password hashing

### Frontend
- React.js
- Material-UI
- Axios for API calls
- React Router for navigation

### Architecture
- MVC (Model-View-Controller) pattern
- RESTful API design
- Clean folder structure following Google coding standards

## Project Structure

```
.
├── backend/
│   ├── config/          # Database configuration
│   ├── controllers/     # Business logic
│   ├── middleware/      # Auth, error handling, upload
│   ├── models/          # Data models
│   ├── routes/          # API routes
│   └── tests/           # Test files
├── frontend/
│   ├── src/
│   │   ├── components/  # Reusable components
│   │   ├── context/     # React context
│   │   ├── pages/       # Page components
│   │   └── App.jsx      # Main app component
│   └── package.json
├── database/
│   ├── schema.sql       # Database schema
│   └── seed.sql         # Seed data
├── docker-compose.yml   # Docker orchestration
├── Dockerfile           # Backend Dockerfile
└── server.js            # Entry point
```

## Prerequisites

- Node.js (v18 or higher)
- MySQL (v8.0 or higher)
- Docker and Docker Compose (optional, for containerized deployment)

## Installation

### Option 1: Local Development

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd "Public infrastructure issue reporter"
   ```

2. **Set up the database**
   ```bash
   # Login to MySQL
   mysql -u root -p
   
   # Run the schema
   source database/schema.sql
   
   # (Optional) Add seed data
   source database/seed.sql
   ```

3. **Configure environment variables**
   ```bash
   # Copy .env.example to .env
   cp .env.example .env
   
   # Edit .env with your database credentials
   ```

4. **Install backend dependencies**
   ```bash
   npm install
   ```

5. **Install frontend dependencies**
   ```bash
   cd frontend
   npm install
   cd ..
   ```

6. **Start the backend server**
   ```bash
   npm run dev
   # Server runs on http://localhost:5000
   ```

7. **Start the frontend development server**
   ```bash
   cd frontend
   npm run dev
   # Frontend runs on http://localhost:3000
   ```

### Option 2: Docker Deployment

1. **Build and start all services**
   ```bash
   docker-compose up -d
   ```

2. **View logs**
   ```bash
   docker-compose logs -f
   ```

3. **Stop services**
   ```bash
   docker-compose down
   ```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get current user profile

### Issues
- `POST /api/issues` - Create a new issue (requires auth)
- `GET /api/issues` - Get all issues (filtered by user role)
- `GET /api/issues/:id` - Get issue by ID
- `PATCH /api/issues/:id/status` - Update issue status (authority only)

### Admin
- `GET /api/admin/dashboard` - Get dashboard statistics
- `POST /api/admin/issues/:id/assign` - Assign issue to authority
- `GET /api/admin/reports` - Generate reports
- `GET /api/admin/users` - Get all users

### Authority
- `GET /api/authority/issues` - Get assigned issues

## Testing

Run backend tests:
```bash
npm test
```

Run tests with coverage:
```bash
npm test -- --coverage
```

## Default Test Users

After running the seed script, you can use these test accounts:

- **Admin**: admin@test.com / password123
- **Authority**: authority@test.com / password123
- **Citizen**: citizen@test.com / password123

## Environment Variables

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

## Best Practices Implemented

- ✅ Clean folder structure
- ✅ RESTful API design
- ✅ Environment variables for configuration
- ✅ Proper naming conventions
- ✅ Error handling middleware
- ✅ Input validation
- ✅ Google Coding Standards compliance
- ✅ MVC architecture pattern
- ✅ JWT-based authentication
- ✅ Role-based access control
- ✅ File upload handling
- ✅ Database connection pooling
- ✅ Comprehensive error handling

## Software Design Pattern

**MVC (Model-View-Controller)** pattern is used:
- **Models**: Data access layer (`backend/models/`)
- **Views**: React components (`frontend/src/pages/`)
- **Controllers**: Business logic (`backend/controllers/`)

## Version Control

This project uses Git for version control. Make sure to:
- Initialize git repository: `git init`
- Add remote: `git remote add origin <repository-url>`
- Commit changes regularly

## License

MIT License

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Write tests
5. Submit a pull request

## Support

For issues and questions, please open an issue on the repository.

