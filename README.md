# CareerOS

A focused, mobile-friendly career planner for **first-year B.Tech Computer Science students**. CareerOS helps students turn early-semester uncertainty into clear weekly execution across skill building, mini-projects, and an AI Career Agent that remembers their context.

## Core Features

1. **Student Profile & Goal Setup (`Profile`)**
   - Captures semester/stage, target role (`Software Engineering`, `AI & Machine Learning`, `Web & App Development`, `Hackathons & Prototyping`), current coding comfort level, weekly hours available, and familiar tools.
   - Auto-saves locally in `localStorage` and includes a one-click **Load Sample Student** preset (`Aarav Sharma`) for instant demos.

2. **Learn & Upskill (`Skill Plan`)**
   - Compares existing foundations against prioritized next skills (`Core`, `Important`, `Bonus`) with rationale and time estimates.
   - Generates a realistic weekly study schedule with hands-on mini-exercises calibrated to the student's available hours and interactive completion tracking.

3. **Build & Showcase (`Projects`)**
   - Recommends 3 weekend-sized mini-projects matched to the student's comfort level and target track.
   - Displays why each project matters, core features, recommended tech stack, and an interactive GitHub README/showcase checklist.
   - Lets students pin an **Active Focus Project** and jump straight into weekly sprint planning with the Career Agent.

4. **AI Career Agent (`Career Agent`)**
   - Maintains connected memory of the student's profile, priority skill gaps, pinned project, and current checklist.
   - Supports follow-up prompts (e.g., *"What should I do today?"*, *"Make my project simpler for this week"*, *"Give me a 7-day sprint"*) and updates **This Week's Action Plan** live when scope or priorities change.

## Architecture Overview

- **Frontend (React 19 + TypeScript + Tailwind CSS v4)**
  - `src/App.tsx`: Top-level workspace state and tab orchestration (`Profile`, `Skill Plan`, `Projects`, `Career Agent`).
  - `src/components/`: Responsive UI views (`TopNav`, `ContextSummaryStrip`, `ProfileSetupView`, `SkillPlanView`, `ProjectsView`, `CareerAgentView`, `EmptyRoadmapCard`).
  - `src/utils/careerState.ts`: Pure state transitions, localStorage persistence helpers, and typed `/api/*` client functions.
  - `src/data/sampleStudent.ts`: Onboarding options and the 1-click sample 1st-year B.Tech CSE student preset.
- **Backend (Express + `@google/genai`)**
  - `server.ts`: Express server mounting Vite dev middleware in development and serving `dist/` in production on port `3000`.
  - `server/geminiHelpers.ts`: Server-side Gemini (`gemini-4-hydrogen`) prompt builders, structured JSON `responseSchema` definitions, error mapping, and Express API routes (`POST /api/roadmap/generate`, `POST /api/agent/chat`, `GET /api/health`).

## Prerequisites & Environment Variables

- **Node.js 22+**
- **`GEMINI_API_KEY`**: Configured server-side via environment variables or the AI Studio **Settings > Secrets** panel (see `.env.example`). Never expose or hardcode API keys in client code.

## Running Locally

```bash
# Install dependencies
npm install

# Start development server (Express + Vite middleware on port 3000)
npm run dev

# Build production frontend bundle
npm run build

# Start production server
npm start
```

## Running Tests & Type Checks

Unit, API route, and React component tests are powered by **Vitest** and **React Testing Library**:

```bash
# Run all unit, backend, and component tests once
npm test

# Run tests in watch mode
npm run test:watch

# Run TypeScript type checking
npm run lint
```

### Test Coverage
- `src/utils/careerState.test.ts`: Tests localStorage persistence & error fallback, profile tool toggling, roadmap state updates, study duration math, project README checklists, and agent action-plan updates.
- `server/geminiHelpers.test.ts`: Tests prompt memory injection, Gemini error mapping, and `POST /api/roadmap/generate` / `POST /api/agent/chat` Express endpoints using an injected stub client.
- `src/App.test.tsx`: Integration tests covering one-click sample preset loading, profile updates, mocked AI roadmap generation, project selection/checklist toggling, and Career Agent checklist synchronization.
