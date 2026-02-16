# RetailApp API

Spring Boot backend for inventory management.

## Prerequisites

- Java 17+
- Maven 3.8+
- PostgreSQL 14+

## Database Setup

```sql
CREATE DATABASE retailapp;
```

Run the migration:

```bash
psql -U postgres -d retailapp -f src/main/resources/db/V1__create_inventory_tables.sql
```

## Running

```bash
cd api
mvn spring-boot:run
```

Starts at `http://localhost:4000`.

## Configuration

Edit `src/main/resources/application.properties`:

| Property | Default |
|---|---|
| `spring.datasource.url` | `jdbc:postgresql://localhost:5432/retailapp` |
| `spring.datasource.username` | `postgres` |
| `spring.datasource.password` | `postgres` |
| `app.upload.dir` | `uploads` |
| `server.port` | `4000` |

## API Endpoints

| Method | Path | Description |
|---|---|---|
| `GET` | `/api/health` | Health check |
| `GET` | `/api/admin/inventory` | List all items |
| `GET` | `/api/admin/inventory/{id}` | Get item by ID |
| `POST` | `/api/admin/inventory` | Create item (multipart) |
| `PUT` | `/api/admin/inventory/{id}` | Update item (multipart) |
| `DELETE` | `/api/admin/inventory/{id}` | Delete item |
| `DELETE` | `/api/admin/inventory/{itemId}/images/{imageId}` | Delete image |
