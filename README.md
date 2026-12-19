# InternTrack

A full-stack internship application and deadline management system built using the MERN stack.

## Project Overview

InternTrack helps students, freshers and internship seekers manage their internship applications, recruitment stages, technical assessments and upcoming deadlines through a centralized dashboard.

The application was motivated by the difficulty of tracking multiple internship applications across different recruitment platforms and remembering time-sensitive technical assignments.

## Features

- User registration and login
- JWT-based authentication
- Password hashing using bcryptjs
- Personalized dashboard
- Internship application CRUD operations
- Recruitment status tracking
- Multiple tasks per internship application
- Automatic deadline urgency indicators
- Search and filtering
- Responsive user interface
- Protected REST API endpoints
- Automated API testing

## Technology Stack

| Category | Technologies |
|----------|-------------|
| Frontend | React.js, Vite, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB Community Server |
| ODM | Mongoose |
| Authentication | JWT, bcryptjs |
| API Communication | Axios |
| Icons | Lucide React |
| Testing | Node.js Test Runner, Assert |
| Version Control | Git, GitHub |
| AI Development | Code0 VS Code Extension, ChatGPT |

## Application Architecture

InternTrack follows a client-server architecture with an MVC-inspired backend.

```mermaid
flowchart TD
    A[React Frontend] --> B[Axios HTTP Requests]
    B --> C[Express Routes]
    C --> D[Authentication Middleware for Protected Routes]
    D --> E[Controllers]
    C --> E
    E --> F[Mongoose Models]
    F --> G[(MongoDB)]
```

### Backend Structure

- **config** — Database connection configuration.
- **controllers** — Business logic and request handling.
- **middleware** — JWT authentication and access verification.
- **models** — MongoDB schemas and validation rules.
- **routes** — REST API endpoint definitions.
- **server.js** — Backend entry point.
- **test.js** — Automated API integration tests.

### Frontend Structure

- **pages** — Authentication, dashboard, applications and tasks.
- **services** — Axios configuration and API communication.
- **App.jsx** — Authentication state and main application rendering.
- **index.css** — Styling and responsive layouts.

## Database Design

The application uses three MongoDB collections.

| Collection | Purpose |
|------------|---------|
| Users | Account information and password hashes |
| Applications | Internship details and recruitment stages |
| Tasks | Assessments, deadlines and completion status |

```mermaid
erDiagram
    USER ||--o{ APPLICATION : creates
    USER ||--o{ TASK : owns
    APPLICATION ||--o{ TASK : contains
```

## Deadline Management

InternTrack calculates task urgency based on the remaining time until the deadline.

| Status | Condition |
|--------|-----------|
| Upcoming | More than 48 hours remaining |
| Approaching | 24 to 48 hours remaining |
| Urgent | Less than 24 hours remaining |
| Overdue | Deadline reached or passed |
| Completed | Task marked as completed |

Deadline indicators are refreshed every minute while the dashboard is open.

## Installation and Setup

### Prerequisites

- Node.js and npm
- MongoDB Community Server
- Git

The application was developed using Node.js v24.14.1.

### 1. Clone the repository

```bash
git clone https://github.com/AlanAntony780/InternTrack.git
cd InternTrack
```

### 2. Install backend dependencies

```bash
cd backend
npm ci
```

### 3. Configure environment variables

Create a `.env` file inside the backend folder using `.env.example` as a reference.

```env
PORT=5001
MONGO_URI=mongodb://127.0.0.1:27017/interntrack
JWT_SECRET=replace_with_a_random_secret
```

Generate a random JWT secret using the following command.

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Replace the JWT_SECRET placeholder with the generated value.

Ensure MongoDB Community Server is running.

### 4. Start the backend

```bash
node server.js
```

Backend URL: http://127.0.0.1:5001

### 5. Start the frontend

Open another terminal from the project root.

```bash
cd frontend
npm ci
npm run dev
```

Frontend URL: http://localhost:5173

Use port 5173 for the frontend because the backend CORS configuration allows this origin.

### 6. Use the application

1. Register a new account.
2. Sign in using your credentials.
3. Add internship applications.
4. Create tasks and assign deadlines.
5. Monitor recruitment progress through the dashboard.

## REST API Endpoints

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register user |
| POST | /api/auth/login | Authenticate user |
| GET | /api/auth/me | Retrieve authenticated user |

### Applications

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/applications | Retrieve applications |
| POST | /api/applications | Create application |
| PUT | /api/applications/:id | Update application |
| DELETE | /api/applications/:id | Delete application |

### Tasks

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/tasks | Retrieve tasks |
| POST | /api/tasks | Create task |
| PUT | /api/tasks/:id | Update task |
| DELETE | /api/tasks/:id | Delete task |

Protected endpoints require a Bearer token in the Authorization header.

## Application Screenshots

### Login

![Login](screenshots/login.png)

### Registration

![Registration](screenshots/register.png)

### Dashboard

![Dashboard](screenshots/dashboard.png)

### Application Management

![Applications](screenshots/applications.png)

### Add Application

![Add Application](screenshots/add-application.png)

### Tasks and Deadlines

![Tasks](screenshots/tasks.png)

The screenshots contain illustrative application data.

## Testing and Debugging

Automated API integration tests were implemented using the Node.js test runner and assertion library.

### Test Results

| Metric | Result |
|--------|--------|
| Total tests | 18 |
| Passed | 18 |
| Failed | 0 |
| Skipped | 0 |
| Pass rate | 100% |

### Tested Functionality

- User registration
- Duplicate email rejection
- Invalid email validation
- Password length validation
- Successful and unsuccessful login
- Unauthorized access prevention
- Authenticated user retrieval
- Application creation, retrieval, updates and deletion
- Invalid application status rejection
- Task creation, retrieval, completion and deletion
- Application deletion verification

### Running Automated Tests

Start a separate test server using Windows Command Prompt from the backend directory.

```cmd
set "PORT=5002"
set "MONGO_URI=mongodb://127.0.0.1:27017/interntrack_test"
node server.js
```

Open another terminal from the backend directory.

```bash
node --test test.js
```

Tests use a separate MongoDB database and generate a new test user for each run.

### Test Output

![Automated Tests](screenshots/testing.png)

### Frontend Quality Checks

```bash
cd frontend
npm run lint
npm run build
```

- ESLint completed without errors or warnings.
- The production build completed successfully.

## AI-Assisted Development Experience

I used the Code0 VS Code Extension during development to understand the MERN stack, plan the backend architecture, review implementation approaches and assist with API development.

Coming from a Django development background, I found it particularly useful to compare familiar concepts with Express and Mongoose.

I also used ChatGPT for additional learning, code suggestions, implementation guidance, debugging and test preparation.

### Activity 1 — Backend Architecture Planning

**Code0 assistance**

Code0 suggested an MVC-based backend structure and explained the responsibilities of models, controllers, routes, middleware and configuration files.

**Independent verification**

I compared the suggested architecture with my project requirements and existing Django knowledge.

**Outcome**

I organized the backend into separate modules and used three MongoDB collections for users, applications and tasks.

### Activity 2 — MongoDB Integration

**Code0 assistance**

Code0 suggested a reusable MongoDB connection function using Mongoose, asynchronous programming and error handling.

**Independent verification**

I reviewed the suggested import and export syntax, connection configuration and Mongoose options with additional guidance. I corrected the configuration for my local MongoDB installation and verified the server connection through terminal output.

**Outcome**

The Express server starts after establishing a successful MongoDB connection.

### Activity 3 — User Model Development

**Code0 assistance**

Code0 helped design the Mongoose User schema and explained field validation, unique indexing, timestamps and password hash selection.

**Independent verification**

I tested trimming, lowercase conversion and invalid email rejection using the Node.js interactive shell. I added email format validation that was missing from the initial suggestion.

**Outcome**

The User model includes validation, normalized email addresses and password hash exclusion from standard queries.

### Activity 4 — Registration API Development

**Code0 assistance**

Code0 assisted with registration controller development, route configuration, password hashing and duplicate account handling.

**Independent verification**

I reviewed the suggested implementation and corrected input validation, duplicate email handling and route integration with additional guidance. I tested registration using curl and inspected the stored records through MongoDB Compass.

**Outcome**

The registration API successfully creates user accounts, rejects duplicate registrations and stores hashed passwords.

## Challenges and Solutions

| Challenge | Solution |
|-----------|----------|
| MongoDB connection configuration | Configured local MongoDB using environment variables |
| Registration endpoint returning 404 | Reviewed route mounting and restarted the backend on port 5001 |
| Authentication errors | Verified Bearer token formatting and login responses |
| Frontend communication failure | Checked API configuration, backend availability and CORS |
| React ESLint errors | Removed unused imports and revised React Hook usage |
| AI-generated implementation issues | Reviewed suggestions and validated functionality through testing |

## Known Limitations

- The application currently runs in a local development environment.
- Deadline reminders are displayed inside the application.
- Email and push notifications are not implemented.
- Password recovery and email verification are not implemented.
- Authentication tokens expire after one hour.
- Automated tests focus on backend APIs, while frontend workflows were tested manually.
- Application and associated task deletion are separate database operations.
- Production deployment would require additional security hardening.

## Future Enhancements

- Email notifications for upcoming deadlines
- Calendar integration
- Resume management
- Application analytics and charts
- Password recovery
- Cloud deployment
- Automated frontend testing

## Author

**Alan Antony**

MCA Student  
TKM College of Engineering

GitHub: [AlanAntony780](https://github.com/AlanAntony780)