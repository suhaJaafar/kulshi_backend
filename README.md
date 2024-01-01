## Description

Kulshi backend built on [Nest](https://github.com/nestjs/nest) framework.

## Installation

You also need to include the following required environment variables in a `.env` file in the root directory
```dotenv
# Platform URLs
PLATFORM_FRONTEND=https://localhost:3000
PLATFORM_BACKEND=https://localhost:3001
PLATFORM_ADMIN_PANEL=https://localhost:3002

# Database
DATABASE_USER=postgres
DATABASE_PASSWORD=pass123
DATABASE_NAME=postgres
DATABASE_PORT=5432
DATABASE_HOST=0.0.0.0

# Redis storage
REDIS_HOST=0.0.0.0
REDIS_PASSWORD=default
REDIS_PORT=6379

# JWT
JWT_SECRET=YOUR_SECRET_KEY_HERE
JWT_TOKEN_AUDIENCE=0.0.0.0:3000
JWT_TOKEN_ISSUER=0.0.0.0:3000
JWT_ACCESS_TOKEN_TTL=28800
JWT_REFRESH_TOKEN_TTL=604800

# Super admin - Change this to your email that you will use to login
SUPER_USERS=youremail@provider.com

# Session
SESSION_SECRET=YOUR_SECRET_KEY_HERE

# Swagger UI - Default username and password are "admin"
SWAGGER_UI_PASSWORD=admin
```

If you are running this on a MacBook with Apple Silicon, you will need to define these variables as well for the docker images to work properly
```dotenv
# Docker compose variables
# Postgres image for Apple Silicon
# POSTGRES_IMAGE=arm64v8/postgres
# Postgres + PostGIS image for Apple Silicon
POSTGRES_IMAGE=gangstead/postgis:13-arm
REDIS_IMAGE=arm64v8/redis
```

```shell
pnpm install
```

Build docker images
```shell
docker-compose up -d
```

If you're changing the database image, you need to drop all volumes and recreate them
```shell
docker-compose down -v && docker-compose up -d
```

## Running the app

development
```shell
pnpm start
```

watch mode
```shell
pnpm start:dev
```

production mode
```shell
pnpm start:prod
```

## Test

unit tests
```shell
pnpm test
```

e2e tests
```shell
pnpm test:e2e
```

test coverage
```shell
pnpm test:cov
```
