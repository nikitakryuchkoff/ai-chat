# High-Performance AI Chat Interface

![CI](https://github.com/YOUR_USERNAME/ai-chat/actions/workflows/ci.yml/badge.svg)
![Deploy](https://github.com/YOUR_USERNAME/ai-chat/actions/workflows/deploy.yml/badge.svg)

React-based chat interface optimized for large text volumes and high-speed streaming.

## Features

| Feature | Implementation |
|---------|---------------|
| Virtualization | `@tanstack/react-virtual` |
| State | Zustand + Immer |
| Markdown | Web Worker + LRU Cache |
| Batching | `requestAnimationFrame` |
| Styling | Tailwind CSS |

## Quick Start

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
```

## GitHub Actions

- **CI** — Runs on every push/PR: type check, lint, build
- **Deploy** — Auto-deploys to GitHub Pages on push to main

## Architecture

```
┌─────────────────────────────────────┐
│           Main Thread               │
│  ┌─────────┐  ┌────────┐  ┌──────┐ │
│  │  React  │◄─┤ Zustand │◄─┤ Gen  │ │
│  └────┬────┘  └────────┘  └──────┘ │
│       │              ▲              │
│       ▼              │              │
│  ┌──────────────────┴┐             │
│  │   Batch Queue     │             │
│  └───────────────────┘             │
├─────────────────────────────────────┤
│           Web Worker                │
│  ┌───────────────────┐             │
│  │  Markdown Parser  │             │
│  └───────────────────┘             │
└─────────────────────────────────────┘
```

## Project Structure

```
src/
├── App.tsx           # Main layout
├── MessageList.tsx   # Virtualized list
├── MessageItem.tsx   # Message component
├── InputArea.tsx     # Input controls
├── components.tsx    # Shared UI
├── store.ts          # Zustand store
├── useMarkdown.ts    # Markdown hook
├── markdown.worker.ts
├── textGenerator.ts
└── types.ts
```

## Performance

- 60 FPS during 15ms streaming
- 100+ messages with virtualization
- Non-blocking markdown parsing
- ~10,000 words generation

## License

MIT
