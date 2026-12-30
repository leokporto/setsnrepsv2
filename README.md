# setsnreps

A personal strength-training app: plan your routines on the computer, log every set on your phone.

> **Status:** design phase. The domain rules, database schema, exercise catalog and UI components are ready. The API and the app screens have not been built yet.

## Why

Logging a set at the gym should take one tap, with last time's numbers in view, and a dropped connection should never cost you a workout. setsnreps does that for a single user, with no social feed, no subscription and no ads.

## What it will do

**First release**

- Group routines into training plans (for example, an ABCDE split), with one active plan at a time
- Copy an old plan to start a new one, keeping the previous values
- Log sets on the phone, with the load and reps from the last workout beside each one
- Supersets, exercise swaps during a workout, and unplanned workouts
- Keep logging when the network drops, then sync when it returns
- A catalog of 235 gym exercises, plus your own
- An editable video link on each exercise to check the technique
- Light and dark themes that follow the device

**Next:** workout history, corrections to saved workouts, data export, English UI and imperial units. Charts and a calendar come after that.

The first release is in Brazilian Portuguese and uses kg and km.

## Tech stack

| Part | Technology | State |
| --- | --- | --- |
| Web app | React 19, TypeScript, Vite, Tailwind CSS 4, Radix UI | UI components only |
| Offline | Installable PWA with IndexedDB | planned |
| API | ASP.NET Core Minimal APIs on .NET 10, EF Core | planned |
| Database | SQL Server (Azure SQL free tier) | schema written |
| Hosting | Azure Container Apps, deployed by GitHub Actions | planned |

## Getting started

You need [Node.js](https://nodejs.org/) 24. For now, the only thing to run is the component page.

```sh
git clone https://github.com/leokporto/setsnrepsv2.git
cd setsnrepsv2/src/web
npm install
npm run dev
```

Open http://localhost:5173.

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the development server |
| `npm test` | Runs the unit tests |
| `npm run build` | Checks types and builds for production |
| `npm run tokens` | Regenerates the CSS variables from `docs/design/tokens.json` |

`dev` and `build` already run `tokens`.

## Repository layout

```
GLOSSARY.md    domain terms
docs/          architecture, schema, catalog, design and decisions
src/web/       web app
```

## Documentation

The documents are written in Portuguese.

- [Architecture](docs/architecture.md): rules, API routes, sync and build order
- [Screens and flows](docs/screens-and-flows.md)
- [Feature list](docs/features.csv), with priorities
- [Database schema](docs/schema.sql)
- [Exercise catalog](docs/catalog.csv), with names in Portuguese and English
- [UI components](docs/design/components.md) and [design tokens](docs/design/tokens.json)
- [Decision records](docs/adr/)
- [Glossary](GLOSSARY.md)
