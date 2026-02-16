# RetailApp

Full-stack inventory management app — Spring Boot API + React frontend + PostgreSQL, all containerized with Docker.

## Quick Start

```bash
cd RetailApp
docker compose up --build
```

That's it. Three services start:

| Service | URL |
|---|---|
| Frontend | http://localhost:3000 |
| API | http://localhost:4000 |
| PostgreSQL | localhost:5432 |

## Stopping

```bash
docker compose down
```

To also wipe the database and uploaded images:

```bash
docker compose down -v
```
