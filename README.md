# Inventory & Order Management System

Full-stack assessment project for managing products, customers, orders, and inventory tracking.

## Stack

- Backend: Python, FastAPI, SQLAlchemy
- Frontend: React, Vite
- Database: PostgreSQL
- Containerization: Docker, Docker Compose
- Cache: Redis

## Features

- Product CRUD with unique SKU validation and non-negative stock.
- Customer create/list/detail/delete with unique email validation.
- Order create/list/detail/delete with multi-product line items.
- Backend-calculated order totals.
- Inventory validation before order creation.
- Automatic stock reduction when orders are placed.
- Stock restoration when orders are cancelled/deleted for products that still exist.
- Dashboard summary for total products, customers, orders, and low-stock products.
- Redis-backed dashboard summary caching with cache invalidation after mutations.
- Automatic sample data seeding on first startup when the database is empty.
- Responsive React UI with form validation and API error messages.

## Project Structure

```text
.
├── backend/
│   ├── app/
│   │   ├── routes/
│   │   ├── config.py
│   │   ├── database.py
│   │   ├── main.py
│   │   ├── models.py
│   │   └── schemas.py
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/
│   ├── src/
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
├── docker-compose.yml
└── .env.example
```

## Run with Docker Compose

1. Create your environment file:

```bash
cp .env.example .env
```

2. Edit `.env` and replace `POSTGRES_PASSWORD` with a strong value.

3. Start the full application:

```bash
docker compose --env-file .env up --build
```

4. Open:

- Frontend: `http://localhost:5173`
- Backend API docs: `http://localhost:8000/docs`
- Health check: `http://localhost:8000/health`

## API Endpoints

Products:

- `POST /products`
- `GET /products`
- `GET /products/{id}`
- `PUT /products/{id}`
- `DELETE /products/{id}`

Customers:

- `POST /customers`
- `GET /customers`
- `GET /customers/{id}`
- `DELETE /customers/{id}`

Orders:

- `POST /orders`
- `GET /orders`
- `GET /orders/{id}`
- `DELETE /orders/{id}`

Dashboard:

- `GET /dashboard/summary`

## Environment Variables

Backend:

- `DATABASE_URL`: PostgreSQL connection string.
- `CORS_ORIGINS`: Comma-separated frontend origins allowed by the API.

Frontend:

- `VITE_API_URL`: Public backend API URL used by the React app.

Docker Compose:

- `POSTGRES_DB`
- `POSTGRES_USER`
- `POSTGRES_PASSWORD`
- `POSTGRES_PORT`
- `REDIS_PORT`
- `BACKEND_PORT`
- `FRONTEND_PORT`
- `DASHBOARD_CACHE_TTL_SECONDS`
- `SEED_SAMPLE_DATA`

Redis:

- Docker Compose starts a Redis service and the backend uses `REDIS_URL=redis://redis:6379/0`.
- The backend caches `GET /dashboard/summary` responses and invalidates that cache when products, customers, or orders change.
- If `REDIS_URL` is missing outside Docker, the API still works without caching.

Sample data:

- `SEED_SAMPLE_DATA=true` seeds products, customers, and example orders only when the database has no products, customers, or orders.
- Set `SEED_SAMPLE_DATA=false` for a completely empty production database.

## Deployment Notes

Backend deployment on Render, Railway, or Fly.io:

1. Create a PostgreSQL database on the hosting platform.
2. Deploy the backend using `backend/Dockerfile`.
3. Set `DATABASE_URL` to the hosted PostgreSQL connection string.
4. Set `CORS_ORIGINS` to the deployed frontend URL.
5. Use `/health` as the health check path if the platform asks for one.

Frontend deployment on Vercel or Netlify:

1. Set the project root to `frontend`.
2. Set build command to `npm run build`.
3. Set publish/output directory to `dist`.
4. Set `VITE_API_URL` to the deployed backend API URL.

Docker Hub backend image:

```bash
docker build -t your-dockerhub-username/inventory-api:1.0 ./backend
docker push your-dockerhub-username/inventory-api:1.0
```

## Submission Checklist

- GitHub repository link: add after pushing this project to GitHub.
- Docker Hub backend image link: add after pushing the backend image.
- Live frontend URL: add after deploying the React app.
- Live backend API URL: add after deploying the FastAPI app.
