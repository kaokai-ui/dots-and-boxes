# Dots and Boxes

A React + TypeScript + Vite implementation of the classic Dots and Boxes board game.

## Features

- Human vs human and human vs AI play modes
- Configurable board sizes
- Undo and restart controls
- Persistent settings and saved game state
- PWA support for installable play
- Automated tests with Vitest

## Getting Started

```bash
npm install
npm run dev
```

## Scripts

- `npm run dev` - start the Vite dev server
- `npm run build` - type-check and build for production
- `npm run preview` - preview the production build locally
- `npm run lint` - run ESLint
- `npm run test` - run the Vitest suite
- `npm run test:watch` - run Vitest in watch mode

## Project Layout

```txt
src/        application code, game logic, hooks, components, tests
public/     static assets
.github/    deployment workflows
```

## Deployment

This project is configured for GitHub Pages deployment with GitHub Actions.
