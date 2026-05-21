# TPR News — Backend (FastAPI + MongoDB)

Slice 1 scaffold for the API described in [`../docs/api-contract.md`](../docs/api-contract.md) and [`../docs/backend-implementation-guide.md`](../docs/backend-implementation-guide.md).

The Next.js frontend still uses mock repositories by default. Wire it up later with `NEXT_PUBLIC_API_BASE=http://localhost:8000` and `apiArticlesRepository.js`.

## Prerequisites

- Python 3.11+
- Docker (for local MongoDB)

## Quick start

```bash
cd backend
cp .env.example .env
make install
make mongo-up
make seed
make dev
```

API: [http://localhost:8000](http://localhost:8000)  
OpenAPI docs: [http://localhost:8000/docs](http://localhost:8000/docs)

### Smoke checks

```bash
curl http://localhost:8000/api/health
curl "http://localhost:8000/api/public/articles?lang=ne&limit=3"
curl "http://localhost:8000/api/public/articles/nijamati-sewa-sudhar-samayatalika?lang=ne"
```

## Seed data

`data/*.json` is exported from the frontend seed (`src/lib/repositories/seedArticles.js`, etc.). Re-export after changing prototype content:

```bash
# from repo root
node -e "..."  # see scripts/export_seed note in PR / or re-run the export one-liner from backend README history
```

Or run from repo root:

```bash
node backend/scripts/export_seed.mjs
```

## Implemented (Slice 1)

| Area | Endpoints |
|------|-----------|
| Health | `GET /api/health` |
| Public articles | list, by slug, by category |
| Public categories | `GET /api/public/categories` |
| Public site settings | `GET /api/public/site-settings` |
| Sitemap helper | `GET /api/public/sitemap-data` |
| Admin articles | CRUD, publish/unpublish, archive |
| Admin categories | list (read-only for now) |
| Admin site settings | GET / PUT |

## Not yet implemented

- JWT auth on `/api/admin/*`
- Homepage config, breaking news, media upload
- Full publish validation (required fields per language)
- Frontend `apiArticlesRepository` adapter

## Tests

```bash
make test
```

Requires MongoDB running and seeded (`make seed`).

## Project layout

```
backend/
  app/
    main.py           # FastAPI app + CORS
    config.py         # env settings
    db.py             # Motor client + indexes
    models/           # Pydantic shapes
    services/         # business logic + serializers
    routers/          # HTTP routes
  data/               # seed JSON (from frontend)
  scripts/seed.py
  tests/
```
