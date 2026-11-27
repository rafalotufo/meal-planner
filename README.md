# Meal Planner

A family recipe notebook and weekly meal planner built with Next.js, TypeScript
and PostgreSQL. Find web recipes, save them to a shared family menu, curate recipe
links, and approve a weekly mix of main dishes, sides and vegetables.

Google sign-in protects family data. Recipe search uses Brave Web Search and
OpenAI curation; publisher links and available photos remain attributed to their
sources. See [features](docs/features.md) for behavior and limits.

## Get started

Use Node.js 24.x, pnpm 10.33.0 and PostgreSQL 17. The included database setup helper
uses Homebrew on macOS. Other environments need their own reviewed PostgreSQL
setup; there is no container setup supplied.

1. Follow [local development](docs/development.md) to install the pinned tools.
2. Copy `.env.example` to ignored `.env.local` and configure your own Google OAuth,
   authentication secret and recipe-provider keys using the
   [configuration guide](docs/configuration.md). Placeholder credentials do not work.
3. On macOS, after installing PostgreSQL 17 and dependencies, run:

   ```bash
   pnpm run db:setup
   pnpm run db:migrate
   pnpm run dev
   ```

Open the exact configured origin, normally `http://localhost:3000`. Configure
eligible Google accounts as described in the configuration guide. Migrations are
explicit operator actions; application startup and builds never migrate storage.

## Documentation

- [Development and verification](docs/development.md)
- [Configuration and authentication](docs/configuration.md)
- [Features and usage](docs/features.md)
- [Self-hosting requirements and current limits](docs/deployment/self-hosting.md)
- [Vercel deployment option](docs/deployment/vercel.md)
- [Maintainer operations and the two-repository workflow](docs/maintainer-operations.md)

The application uses a server runtime; static-only hosting is insufficient.
Some scheduler/verification behavior remains bound to the maintainer installation.
The guides describe those limits rather than claiming every feature is portable.

## Contributing and license

Read [AGENTS.md](AGENTS.md), [the org protocol](org/protocol.md), and the
[feature artifact convention](intent/README.md) before changes. Keep independent
review and human merge/release gates. Historical `intent/` and `org/` evidence
remains in this repo; it is not current installation authority.

The project is licensed under [GNU AGPL v3](LICENSE). Preserve the
[T-Rex third-party notices](public/games/t-rex/THIRD-PARTY-NOTICES.txt) and existing
third-party licenses when reusing their material.
