# studentAuth

Deployment and config scaffolding for the Krakenz LMS backend — a NestJS 11 application on Fastify, with PostgreSQL, Redis, MinIO/S3, JWT auth, websockets and Swagger.

## What is in this repo

* `Dockerfile` — multi-stage Node 22 build (yarn, production image, non-root user)
* `docker-compose.yml` — runs the backend container (`krakenz-lms-backend`, port 6779 → 3000) from `.env`
* `docker-compose.minio.yml` — commented-out local MinIO setup for development
* `.env.example` — every environment variable the backend needs (database, JWT, Redis, S3, SMTP, admin defaults)
* `test-oauth.md` — OAuth testing notes
* `package.json` — the backend's dependencies and scripts

## What is not in this repo

The application source (`src/`) is not present here, so the Docker image does not build from this repo alone — `yarn build` (`nest build`) has no entry point to compile. This repo is the deployment/config side; the application code lives elsewhere.

## Run (once the application source is present)

```bash
cp .env.example .env   # fill in real values
docker compose up --build
```

The API listens on port 6779 (mapped to 3000 in the container).

## Notes

* A `.env` file is committed in this repo. Committed env files should be treated as exposed: check whether it holds real secrets, rotate them if it does, and remove the file from version control.
