# InsightFlow - Multi-Tenant Analytics Dashboard

A production-style SaaS analytics platform built with Django, React, Redis, and PostgreSQL.

## Features

- **Multi-Tenancy**: Strict data isolation using workspaces.
- **OAuth2 Authentication**: Integrated Google and GitHub login flows.
- **Real-time Analytics**: Event ingestion and aggregation.
- **Redis Caching**: High-performance dashboard summary endpoints.
- **Responsive Dashboard**: Premium UI with interactive charts using Recharts.
- **Dockerized**: Entire stack orchestrated with Docker Compose.

## Tech Stack

- **Backend**: Django, Django REST Framework, Redis (for caching & sessions), PostgreSQL.
- **Frontend**: React (Vite), Tailwind CSS, TanStack Query, Recharts.
- **DevOps**: Docker, Docker Compose.

## Getting Started

### Prerequisites

- Docker and Docker Compose installed.

### Setup

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd Multi-Tenant-Analytics-Dashboard
   ```

2. **Configure Environment Variables**:
   Copy `.env.example` to `.env` and fill in your OAuth credentials.
   ```bash
   cp .env.example .env
   ```

3. **Run the Application**:
   ```bash
   docker-compose up --build
   ```

4. **Initialize Database**:
   In a new terminal, run the migrations:
   ```bash
   docker-compose exec backend python manage.py migrate
   ```

5. **Access the App**:
   - Frontend: [http://localhost:5173](http://localhost:5173)
   - Backend API: [http://localhost:8000/api/](http://localhost:8000/api/)

## API Architecture

### Multi-Tenancy Strategy
Data isolation is enforced at the database level using `workspace_id` on all relevant tables. API endpoints use a `workspace_slug` in the URL, and a custom permission class `IsWorkspaceMember` verifies the user's access before any data is returned.

### Caching Strategy
The `/dashboard/summary/` endpoint is cached in Redis using a workspace-specific key (e.g., `workspaces:{id}:dashboard_summary`). The cache is automatically invalidated when new events are ingested for that workspace.

## Documentation

### Endpoints
- `POST /api/auth/google/`: Exchange Google code for session.
- `POST /api/auth/github/`: Exchange GitHub code for session.
- `GET /api/workspaces/`: List workspaces for current user.
- `POST /api/w/<slug>/events/`: Ingest a new event.
- `GET /api/w/<slug>/dashboard/summary/`: Get aggregated metrics.
- `GET /api/w/<slug>/dashboard/timeseries/`: Get time-series activity data.
