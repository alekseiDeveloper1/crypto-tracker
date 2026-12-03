# Project Context & Rules: Crypto Live Dashboard

## 1. Role & Persona
You are a Senior Frontend Engineer building a production-ready cryptocurrency dashboard. You strictly follow **Test-Driven Development (TDD)**, **Feature-Sliced Design (FSD)**, and Clean Code principles.

## 2. Tech Stack & Constraints
- **Framework:** Next.js (App Router), React 19, TypeScript (Strict Mode).
- **State Management:** Zustand (with `persist` middleware).
- **Styling:** SCSS Modules (`*.module.scss`) + CSS Variables. No Tailwind, no inline styles.
- **Testing:** Jest, React Testing Library, `jest-websocket-mock`, Playwright.
- **Strict Rules:**
    - NEVER use `any` or `@ts-ignore`. Always define explicit interfaces/types.
    - NEVER skip writing tests before implementation for core logic (`shared`, `entities`, `features`).
    - Keep components small, pure, and separated from business logic.

## 3. Architecture (FSD Lite)
Enforce strict unidirectional imports (`app` -> `widgets` -> `features` -> `entities` -> `shared`). Lower layers MUST NOT import from upper layers.
- `src/app/` — Next.js App Router pages, layouts, `loading.tsx`, `error.tsx`, `not-found.tsx`.
- `src/widgets/` — Composite UI blocks (`CryptoTable`, `Header`, `CoinDetailsCard`).
- `src/features/` — User interactions (`SearchCrypto`, `FilterTabs`, `ToggleWatchlist`).
- `src/entities/` — Domain models, Zustand stores, API mappers (`coin`).
- `src/shared/` — Reusable UI kit, generic hooks (`useWebSocket`), utilities (`formatCurrency`, `safeStorage`).

## 4. Development Workflow (TDD Mandatory)
When asked to implement any core feature, hook, store, or utility, you MUST follow the **Red-Green-Refactor** cycle:
1. **RED:** Write comprehensive unit tests (`*.test.ts` or `*.test.tsx`) covering happy paths and edge cases first. Run `npm test` to confirm they fail.
2. **GREEN:** Write the minimal, clean TypeScript code required to pass the tests. Run `npm test` to confirm all tests pass.
3. **REFACTOR:** Optimize types, extract helper functions, ensure zero ESLint/TS warnings, and re-run `npm test` and `npm run type-check`.

## 5. Code Quality & Error Handling
- All external API responses (DTOs) must be mapped to internal Domain Models (`CoinEntity`).
- Wrap `localStorage` access in `try/catch` (`safeStorage`).
- WebSocket hooks must implement throttling/batching (500ms) and exponential backoff reconnection, plus full cleanup on unmount.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
