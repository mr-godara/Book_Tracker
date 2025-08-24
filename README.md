# 📚 Book Tracker

A beautiful, modern Book Tracker application with an intuitive interface for managing your personal library. Built with production-ready technologies and modern design patterns.

## ✨ Features

- **Beautiful UI**: Modern glass-morphism design with smooth animations
- **Reading Status Tracking**: Organize books by "Want to Read", "Reading", and "Completed"
- **Search & Filter**: Easily find books by title, author, or status
- **Responsive Design**: Works seamlessly on desktop and mobile devices
- **Real-time Updates**: Instant UI updates with optimistic updates
- **Dark Mode Support**: Automatic dark/light theme switching
- **Accessibility**: Full keyboard navigation and screen reader support

## 🛠️ Tech Stack

**Frontend:**
- Next.js 14 (React framework)
- TailwindCSS (Styling)
- React Query (Data fetching & caching)
- Framer Motion (Animations)
- TypeScript

**Backend:**
- NestJS 10 (Node.js framework)
- Prisma ORM (Database toolkit)
- PostgreSQL 16 (Database)
- TypeScript

**DevOps:**
- Docker Compose (Container orchestration)
- Multi-stage Dockerfile builds

## 🚀 Quick Start

### Prerequisites
- Docker and Docker Compose installed
- Git installed

### 1. Clone the Repository
```bash
git clone <repository-url>
cd Book_Tracker
```

### 2. Start the Application
```bash
# Build and start all services
docker compose up --build

# Or run in background
docker compose up --build -d
```

### 3. Access the Application
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:4000
- **Database**: localhost:5432

The application will automatically:
- Set up the PostgreSQL database
- Run database migrations
- Seed sample data
- Start all services


## 📋 Available Commands

### Docker Commands
```bash
# Start all services
docker compose up

# Start services in background
docker compose up -d

# Build without cache
docker compose build --no-cache

# View logs
docker compose logs

# View specific service logs
docker compose logs frontend
docker compose logs backend
docker compose logs db

# Stop all services
docker compose down

# Stop and remove volumes
docker compose down -v

# Restart a specific service
docker compose restart frontend
```

### Database Commands
```bash
# Run migrations manually
docker compose exec backend npx prisma migrate deploy

# Reset database
docker compose exec backend npx prisma migrate reset

# View database with Prisma Studio
docker compose exec backend npx prisma studio

# Access PostgreSQL directly
docker compose exec db psql -U postgres -d booktracker
```

## 🔧 Development Setup

### Environment Variables
The application uses sensible defaults, but you can customize by creating a `.env` file:

```env
# Database
DATABASE_URL=postgresql://postgres:postgres@db:5432/booktracker?schema=public
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
POSTGRES_DB=booktracker

# Backend
PORT=4000
NODE_ENV=development

# Frontend
NEXT_PUBLIC_API_BASE_URL=http://localhost:4000
```

### Local Development (without Docker)

#### Backend Setup
```bash
cd packages/backend

# Install dependencies
npm install

# Set up database URL
export DATABASE_URL="postgresql://postgres:postgres@localhost:5432/booktracker?schema=public"

# Run migrations
npx prisma migrate deploy

# Generate Prisma client
npx prisma generate

# Seed database
npx prisma db seed

# Start development server
npm run start:dev
```

#### Frontend Setup
```bash
cd packages/frontend

# Install dependencies
npm install

# Set API URL
export NEXT_PUBLIC_API_BASE_URL="http://localhost:4000"

# Start development server
npm run dev
```

## 📡 API Documentation

### Books Endpoints

#### Get All Books
```http
GET /books?search=<query>&status=<status>&sortByStatus=<asc|desc>
```

**Response:**
```json
{
  "data": [
    {
      "id": "uuid",
      "title": "Book Title",
      "author": "Author Name",
      "status": "READING",
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  ],
  "total": 1
}
```

#### Create Book
```http
POST /books
Content-Type: application/json

{
  "title": "Book Title",
  "author": "Author Name",
  "status": "WANT_TO_READ" // Optional
}
```

#### Update Book Status
```http
PATCH /books/:id/status
Content-Type: application/json

{
  "status": "COMPLETED"
}
```

### Status Values
- `WANT_TO_READ`: Books you want to read
- `READING`: Currently reading
- `COMPLETED`: Finished reading

### Example API Calls
```bash
# Get all books
curl http://localhost:4000/books

# Search books
curl "http://localhost:4000/books?search=atomic"

# Filter by status
curl "http://localhost:4000/books?status=READING"

# Add a new book
curl -X POST http://localhost:4000/books \
  -H "Content-Type: application/json" \
  -d '{"title":"The Clean Coder","author":"Robert C. Martin"}'

# Update book status
curl -X PATCH http://localhost:4000/books/[book-id]/status \
  -H "Content-Type: application/json" \
  -d '{"status":"COMPLETED"}'
```

## 🧪 Testing

### Backend Tests
```bash
# Run all tests
cd packages/backend
npm test

# Run tests in watch mode
npm run test:watch

# Run with coverage
npm run test:cov
```

### Frontend Testing
```bash
cd packages/frontend
npm test
```

## 🐛 Troubleshooting

### Common Issues

#### Port Already in Use
```bash
# Check what's using the port
netstat -an | find "3000"
netstat -an | find "4000"

# Kill process on port (Windows)
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

#### Database Connection Issues
```bash
# Reset database
docker compose down -v
docker compose up -d db
docker compose exec backend npx prisma migrate deploy
```

#### Clear Docker Cache
```bash
# Remove all containers and images
docker compose down
docker system prune -a

# Rebuild from scratch
docker compose build --no-cache
docker compose up
```

#### Frontend Build Issues
```bash
# Clear Next.js cache
cd packages/frontend
rm -rf .next
npm run build
```

### Logs and Debugging
```bash
# View detailed logs
docker compose logs -f

# Debug specific service
docker compose logs -f backend

# Check container status
docker compose ps

# Execute commands in containers
docker compose exec backend sh
docker compose exec frontend sh
```

## 🔄 Updates and Maintenance

### Updating Dependencies
```bash
# Update backend dependencies
cd packages/backend
npm update

# Update frontend dependencies
cd packages/frontend
npm update

# Rebuild containers
docker compose build --no-cache
```

### Database Migrations
```bash
# Create new migration
cd packages/backend
npx prisma migrate dev --name migration_name

# Apply migrations in production
npx prisma migrate deploy
```

## 📝 Project Structure
```
Book_Tracker/
├── packages/
│   ├── backend/              # NestJS backend
│   │   ├── src/             # Source code
│   │   ├── prisma/          # Database schema & migrations
│   │   └── Dockerfile       # Backend container config
│   └── frontend/            # Next.js frontend
│       ├── app/             # App router pages
│       ├── lib/             # Utilities & API client
│       └── Dockerfile       # Frontend container config
├── docker-compose.yml       # Container orchestration
└── README.md               # This file
```



## 📄 License

This project is licensed under the MIT License.

---

