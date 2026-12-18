# Custom App

A production-ready React web application scaffold.

## Tech Stack

| Layer             | Choice                  | Version |
|-------------------|-------------------------|---------|
| Framework         | React                   | 19.3.1  |
| Language          | TypeScript              | 5.9.3   |
| Bundler           | Vite                    | 8.4.4   |
| UI Library        | Mantine                 | 9.9.1   |
| State Management  | Redux Toolkit           | 2.16.0  |
| Package Manager   | npm                     | —       |

## Project Structure

```
src/
├── app/
│   └── store.ts          # Redux store configuration
├── components/           # Shared, reusable UI components
├── features/             # Feature slices (Redux) + feature-scoped components
├── hooks/
│   └── redux.ts          # Typed useAppDispatch / useAppSelector hooks
├── pages/                # Route-level page components
├── styles/               # Global CSS / theme tokens
├── App.tsx               # Root component (MantineProvider)
├── main.tsx              # App entry point (ReactDOM + Redux Provider)
└── vite-env.d.ts
```

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Production build
npm run build

# Preview production build
npm run preview
```

## Available Scripts

| Script            | Description                                      |
|-------------------|--------------------------------------------------|
| `npm run dev`     | Start Vite dev server with HMR                   |
| `npm run build`   | Type-check with `tsc` then bundle with Vite      |
| `npm run preview` | Serve the production build locally               |
| `npm run lint`    | Run ESLint across all TypeScript source files     |
| `npm run format`  | Format source files with Prettier                |
| `npm run format:check` | Check formatting without writing changes    |
| `npm run type-check`  | Run `tsc --noEmit` without building          |

## Path Aliases

`@/` maps to `src/`. Use it in imports instead of relative paths:

```ts
import { useAppSelector } from '@/hooks/redux';
```

## Adding a Feature Slice

1. Create `src/features/<name>/<name>Slice.ts` using `createSlice`.
2. Export the reducer and wire it into `src/app/store.ts`.
3. Export actions and use `useAppDispatch` / `useAppSelector` from `@/hooks/redux`.

## Mantine Theme Customisation

Pass a `theme` prop to `MantineProvider` in `src/App.tsx`:

```tsx
import { createTheme, MantineProvider } from '@mantine/core';

const theme = createTheme({ primaryColor: 'teal' });

<MantineProvider theme={theme}>…</MantineProvider>
```

## Security Audit

Audited 2026-12-16 with `npm audit` — **0 vulnerabilities found**.
