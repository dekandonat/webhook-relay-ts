# webhook-relay-ts

TypeScript + Express 5 + Prisma 7 + PostgreSQL.

## Run everything in Docker

```sh
docker compose up --build
```

This starts Postgres, runs `prisma migrate deploy` (the `migrate` service), then starts the app on http://localhost:3000.

## Local development

```sh
cp .env.example .env
docker compose up -d db     # just the database
npm install
npm run db:migrate          # apply / create migrations (prisma migrate dev)
npm run dev                 # tsx watch
```

## Changing the schema

Edit `prisma/schema.prisma`, then run `npm run db:migrate -- --name <change>`. Commit the generated migration; Docker applies it on the next `up`.
