[![Deploy](https://github.com/sudogists/kulshi-backend/actions/workflows/deploy.yml/badge.svg)](https://github.com/sudogists/kulshi-backend/actions/workflows/deploy.yml)

## Description

Kulshi backend built on [Nest](https://github.com/nestjs/nest) framework.

## Installation

- Duplicate the `.env.example` file and rename it to `.env`. Fill in the necessary environment variables.
For the variables that requires a secret, you can generate a secret using the command below:

    ```shell
    openssl rand -base64 32
    ```

- Prepare docker images needed to run the application
    ```shell
    docker-compose up -d
    ```

- If you're changing the database image, you need to drop all volumes and recreate them
    ```shell
    docker-compose down -v && docker-compose up -d
    ```

## Running the app

development
```shell
pnpm start:dev
```

## Test

Run unit tests
```shell
pnpm test
```

## Working with migrations

- Create a new migration
    ```shell
    pnpm migration:generate db/migrations/<migration-name>
    ```
- Run migrations
    ```shell
    pnpm migration:run
    ```

- Revert migrations
    ```shell
    pnpm migration:revert
    ```

- Show migration status
    ```shell
    pnpm migration:show
    ```
