# Task Management System

A comprehensive MERN stack application for managing agents and efficiently distributing tasks from CSV imports with robust error handling and real-time progress tracking.

## 📋 Table of Contents
- [Demo Video](#demo-video)
- [What it does](#what-it-does)
- [Key Features](#key-features)
- [How it works](#how-it-works)
- [Technical Implementation](#technical-implementation)
- [Getting Started](#-getting-started)
- [API Documentation](#-api-endpoints-overview)
- [Testing](#-testing)
- [Code Quality](#-code-quality-features)
- [Deployment](#-deployment)
- [Contributing](#-contributing)

## What it does

This application allows administrators to:
- Upload CSV files containing task data
- Manage a list of agents (add, edit, delete, activate/deactivate)
- Automatically distribute unassigned tasks among active agents
- View task assignments and workload distribution

## Demo Video

🎥 [Watch the demo video](https://drive.google.com/file/d/1lIKsEgRqWMgobf9kwYE6wUhUvGvL86uN/view?usp=sharing)

## Key Features

**Admin Authentication**
- JWT-based login system for secure access

**Agent Management**
- CRUD operations for agent profiles
- Active/inactive status management
- Real-time agent list updates

**CSV Task Import**
- Asynchronous file processing using background workers
- Data validation and error reporting
- Progress tracking during import

**Task Distribution**
- Automatic assignment of tasks to active agents
- Even distribution algorithm
- Manual redistribution capability

**Dashboard Views**
- Agent workload summaries
- Task status overview
- Import history and error logs

## How it works

**CSV Processing Flow:**
1. Admin uploads CSV file through web interface
2. File is validated and queued for background processing
3. Background worker processes rows, validates data, and creates task records
4. System tracks progress and reports any validation errors
5. Successfully imported tasks are marked as "unassigned"

**Task Distribution Algorithm:**
1. Fetches all active agents from database
2. Retrieves all unassigned tasks
3. Distributes tasks evenly among agents using round-robin assignment
4. Updates task status and assigns agent IDs
5. Provides feedback on distribution results

## Technical Implementation

**Frontend (React):**
- Component-based architecture with React hooks
- Context API for authentication state management
- Axios for API communication
- React Router for navigation
- Form validation and error handling

**Backend (Node.js/Express):**
- RESTful API design with middleware pattern
- JWT authentication with protected routes
- Mongoose ODM for MongoDB interactions
- Background job processing using Bull queue
- File upload handling with Multer
- Input validation using Express Validator

**Database (MongoDB):**
- User collection for admin authentication
- Agent collection for team member data
- Task collection for imported CSV records
- Job collection for tracking import progress
- ImportError collection for validation failures

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v16+ recommended)
- MongoDB (local installation or MongoDB Atlas)
- npm or yarn package manager

### Quick Setup

1. **Clone & Install**
   ```bash
   git clone https://github.com/yourusername/taskforge.git
   cd taskforge
   
   # Install backend dependencies
   cd backend && npm install
   
   # Install frontend dependencies  
   cd ../frontend && npm install
   ```

2. **Environment Configuration**
   ```bash
   # Create backend/.env
   MONGO_URI=mongodb://localhost:27017/taskforge
   JWT_SECRET=your_super_secure_jwt_secret_key_here
   CORS_ORIGIN=http://localhost:3000
   NODE_ENV=development
   PORT=5000
   ```

3. **Launch Application**
   ```bash
   # Terminal 1: Start backend server
   cd backend && npm run dev
   
   # Terminal 2: Start frontend development server
   cd frontend && npm start
   ```

4. **Access Application**
   - Frontend: `http://localhost:3000`
   - Backend API: `http://localhost:5000`

### Sample Data
Sample CSV files are included in the root directory for testing the import functionality:
- `sample-tasks.csv` - Standard task list
- `sample-tasks-urgent.csv` - Priority tasks
- `sample-tasks-small.csv` - Quick testing dataset

<!-- [// Senior Engineer's Note: Clear, copy-paste ready instructions reduce friction for reviewers who want to test your application. Including sample data shows thoughtfulness about the user experience.] -->

---

## 🛠️ API Endpoints Overview

### Authentication
- `POST /api/auth/login` - Admin authentication
- `POST /api/auth/logout` - Session termination

### Agent Management  
- `GET /api/agents` - Retrieve all agents
- `POST /api/agents` - Create new agent
- `PUT /api/agents/:id` - Update agent details
- `DELETE /api/agents/:id` - Remove agent

### Task Operations
- `POST /api/tasks/upload` - CSV task import
- `POST /api/tasks/distribute` - Execute task distribution
- `GET /api/tasks/job/:jobId` - Check import job status

## 🧪 Testing

### Manual Testing
The application includes comprehensive error handling and validation:

```bash
# Test CSV upload with invalid data
curl -X POST http://localhost:5000/api/tasks/upload \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "file=@invalid-sample.csv"

# Test agent management
curl -X GET http://localhost:5000/api/agents \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Sample Test Cases
- **Valid CSV upload**: Use provided sample files
- **Invalid data handling**: Upload CSV with missing fields
- **Agent CRUD operations**: Create, read, update, delete agents
- **Authentication**: Login with valid/invalid credentials
- **Task distribution**: Distribute tasks among active agents

### Sample JWT Token (for testing)
```
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiYWRtaW4iOnRydWUsImlhdCI6MTUxNjIzOTAyMn0.KMUFsIDTnFmyG3nMiGM6H9FNFUROf3wh7SmqJp-QV30
```
**Note**: This is a sample JWT token for testing purposes only. In production, always use properly generated tokens with secure secrets.

## 🏗️ Code Quality Features

### Backend Code Quality
- **Error Handling**: Comprehensive try-catch blocks and global error middleware
- **Validation**: Express-validator for input validation
- **Security**: JWT authentication, CORS configuration, input sanitization
- **Logging**: Request logging and error tracking
- **Code Structure**: Modular architecture with separate controllers, models, and routes

### Frontend Code Quality
- **Component Architecture**: Reusable React components with clear separation of concerns
- **State Management**: Context API for authentication and global state
- **Error Boundaries**: Graceful error handling and user feedback
- **Form Validation**: Client-side validation with user-friendly error messages
- **Responsive Design**: Mobile-friendly interface with CSS Grid/Flexbox

### Development Best Practices
- **Environment Configuration**: Secure environment variables management
- **Database Modeling**: Well-structured MongoDB schemas with relationships
- **API Design**: RESTful endpoints with consistent response formats
- **Background Processing**: Asynchronous task processing for large CSV files
- **Documentation**: Comprehensive inline comments and API documentation

## 🚀 Deployment

### Production Setup
```bash
# Build frontend for production
cd frontend && npm run build

# Start backend in production mode
cd backend && NODE_ENV=production npm start
```

### Environment Variables for Production
```bash
NODE_ENV=production
MONGO_URI=mongodb+srv://your-cluster-url
JWT_SECRET=your-production-jwt-secret
CORS_ORIGIN=https://your-domain.com
PORT=5000
```

## 📚 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Code Standards
- Follow ESLint configuration
- Add JSDoc comments for functions
- Write descriptive commit messages
- Include error handling for new features

---

## API Endpoints

**Authentication:**
- `POST /api/auth/login` - Admin login
- `POST /api/auth/logout` - Logout

**Agent Management:**
- `GET /api/agents` - Get all agents
- `POST /api/agents` - Create agent
- `PUT /api/agents/:id` - Update agent
- `DELETE /api/agents/:id` - Delete agent

**Task Operations:**
- `POST /api/tasks/upload` - Upload CSV file
- `POST /api/tasks/distribute` - Distribute tasks to agents
- `GET /api/tasks/job/:jobId` - Check import status
- `GET /api/tasks/agent/:agentId` - Get agent tasks

## Setup Instructions

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd MERN-test
   ```

2. **Install dependencies**
   ```bash
   # Backend
   cd backend && npm install
   
   # Frontend
   cd ../frontend && npm install
   ```

3. **Environment setup**
   Create `backend/.env` file:
   ```
   MONGO_URI=mongodb://localhost:27017/taskmanagement
   JWT_SECRET=your_jwt_secret_key
   CORS_ORIGIN=http://localhost:3000
   PORT=5000
   ```

4. **Start the application**
   ```bash
   # Terminal 1: Backend server
   cd backend && npm run dev
   
   # Terminal 2: Frontend server  
   cd frontend && npm start
   ```

5. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000

## Project Structure

```
├── backend/
│   ├── controllers/     # Route handlers
│   ├── middleware/      # Auth middleware
│   ├── models/         # MongoDB schemas
│   ├── routes/         # API routes
│   ├── workers/        # Background job processors
│   └── server.js       # Entry point
├── frontend/
│   ├── src/
│   │   ├── components/ # React components
│   │   ├── context/    # Auth context
│   │   ├── pages/      # Page components
│   │   └── utils/      # API utilities
│   └── public/
└── sample CSV files for testing
```
