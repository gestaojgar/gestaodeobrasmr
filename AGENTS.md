# Project Guide

## Architecture

This is a Vite React single-page application deployed on Netlify. The browser authenticates with Netlify Identity, calls same-origin endpoints under `/api/obras`, and stores each user's projects in Netlify Database. Construction calculations and presentation logic remain client-side.

## Key Directories

- `src/App.tsx`: authentication flow, project selection, loading, and autosave orchestration.
- `src/components/`: dashboard and domain-specific workspaces.
- `src/lib/netlifyClient.ts`: Identity integration and typed API wrapper.
- `src/types.ts`: domain models and calculation helpers.
- `netlify/functions/obras.mts`: authenticated CRUD API.
- `db/`: Drizzle schema and database client.
- `netlify/database/migrations/`: generated database migrations.

## Conventions

- Keep user-facing copy in Brazilian Portuguese.
- Preserve the existing dark construction-management visual system and CSS variables.
- Keep database access inside Netlify Functions; never import database modules into browser code.
- Scope every database query by the authenticated Identity user ID.
- Keep project autosave payloads backward-compatible with `ObraData`.
- Generate a new migration after every schema change; never edit an already deployed migration.

## Non-obvious Decisions

- Project detail state is stored as JSONB while searchable listing metadata uses dedicated columns.
- Identity cookies authenticate same-origin Function requests without exposing credentials in the UI.
- Local development must use `netlify dev`, not standalone Vite, because authentication and persistence depend on Netlify services.
