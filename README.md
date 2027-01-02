# Sampurna Pathshala website

Website and staff dashboard for **SAMPURNA PATHSHALA PRIVATE LIMITED**, an overseas education consultancy in Bengaluru. Intended address: https://sampurnapathshala.com. It is not live yet.

## Run it on your computer

You need Node.js 20.9 or newer and a MySQL 8 or MariaDB 10.6+ database.

```bash
npm install
cp .env.example .env.local      # fill in DATABASE_URL and APP_SECRET (openssl rand -hex 32)
npm run db:setup                # creates tables and loads the starting content
npm run admin:create            # creates a dashboard account
npm run dev                     # http://localhost:3000, dashboard at /admin
```

## Commands

| Command | What it does |
|---|---|
| `npm run build`, `npm start` | Production build and server |
| `npm test` | Unit tests |
| `npm run test:e2e` | Browser tests, using their own temporary database |
| `npm run lint`, `npm run typecheck` | Code checks |
| `npm run backup` | Dated database backup in `backups/` (needs `mysqldump`) |
| `npm run research:import -- [folder] [--overwrite]` | Loads country, university and scholarship files |
| Add a file to `src/content/blog` | Publishes a blog post at the next start. See `docs/BLOG_GUIDE.md` |

## Documents

| File | Read it for |
|---|---|
| [Progress](docs/PROGRESS.md) | What is finished, what is not, and what is needed |
| [Content requirements](docs/CONTENT_REQUIREMENTS.md) | Everything the company must supply or approve |
| [Deployment guide](docs/DEPLOYMENT_GUIDE.md) | Going live, step by step |
| [Environment variables](docs/ENVIRONMENT_VARIABLES.md) | Every setting |
| [Testing report](docs/TESTING_REPORT.md) | What was tested and what was not |
| [Staff app](docs/STAFF_APP.md) | The dashboard as a phone app, and alerts for new enquiries |
| [Lead follow-up](docs/LEAD_FOLLOW_UP.md) | Stages, sources, automatic email and the performance page |
| [Architecture](docs/PROJECT_ARCHITECTURE.md), [design system](docs/DESIGN_SYSTEM.md), [database](docs/DATABASE_SCHEMA.md) | How it is built |

## Rules for anyone editing this site

- Never invent partnerships, statistics, testimonials, awards, accreditation or founder details.
- A university is shown as "Official partner" only with a verification date and evidence. The dashboard enforces this.
- Passwords and keys belong in the host's settings, never in this repository.
- Legal pages are drafts until an Indian lawyer has approved them.
