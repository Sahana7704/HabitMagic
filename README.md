# HabitMagic — Daily Quest Habit Tracker

A gamified daily habit and task tracker built from the "Vivid Habit" Stitch UI/UX design. Works **completely offline** on both phone and PC, supports multiple user profiles on one device, and rewards consistency with streaks and collectible stickers.

## Features

- **Multi-profile login** — Each person (you, your mom, etc.) gets their own profile with an optional 4-digit PIN. All data is scoped per profile and stays on the device.
- **Daily habit tracking** — Add habits with a name, icon, reminder time, and which days of the week they repeat.
- **Offline local notifications** — Uses the browser/OS Notification API directly. No push server, no internet connection required, works as long as the app is open or installed as a PWA.
- **Positive reinforcement** — Completing a task triggers a particle "burst" animation and a random encouraging message.
- **Streaks** — A day only counts toward your streak if every habit scheduled for that day is completed. A 35-day heatmap, current streak, longest streak, and total completions are all tracked.
- **Sticker rewards** — 10 collectible stickers unlock automatically at streak milestones (3, 5, 7, 10, 14, 21, 30, 50, 75, 100 days), visible in a sticker vault with a progress bar toward the next unlock.
- **Light / dark mode** — Full theme toggle matching the watercolor-glassmorphism design system from the Stitch export, persisted across sessions.
- **Installable PWA** — Add to home screen on Android/iOS, or install as a desktop app on Windows/Mac/Linux via Chrome/Edge. Works fully offline after first load (service worker precaches everything).

## What was added vs. the original design export

- Built a real **Streaks** tab (calendar heatmap + stats) since the design only specified Tasks, Stickers, Manage Habits and Edit Habit — Streaks was referenced in the bottom nav but had no screen.
- Replaced the design's CDN-hosted Tailwind + Material Symbols font with a **self-contained build** (Vite + plain CSS + bundled `lucide-react` icons) so the app has zero runtime dependency on the internet once built.
- Added a working **PIN-based multi-profile system** (the design showed the UI for it but no logic).
- Added an in-app **notification permission flow** since real alarms require explicit browser permission.
- Removed reliance on a backend/auth server — everything is local-storage based by design, since the brief asked for an app that works "without any internet, whenever I want."

## Tech stack

- React 18 + Vite
- `vite-plugin-pwa` (Workbox) for offline service worker + installability
- `lucide-react` for icons (no external font/CDN)
- Plain CSS using the exact design tokens from the Stitch `DESIGN.md` (colors, radii, spacing, glassmorphism)
- `localStorage` as the data layer — no database, no backend, no network calls

## Running it locally

```bash
npm install
npm run dev       # local dev server
npm run build     # production build → dist/
npm run preview   # preview the production build
```

## Installing as an app

1. Run `npm run build`, then serve the `dist/` folder (or deploy it anywhere static — Vercel, Netlify, GitHub Pages).
2. On Chrome/Edge (desktop or Android): open the site → click the install icon in the address bar (or "Add to Home Screen" on mobile).
3. On iOS Safari: open the site → Share → "Add to Home Screen".
4. Once installed, it works fully offline — no internet needed to open it, track habits, or receive reminders while the app is running.

## Data & privacy

All profiles, habits, completions, and stickers are stored in the browser's `localStorage` on the device. Nothing is sent over the network. Switching profiles just changes which profile's data is read — your mom's data and your data never mix and both persist independently after logout/login.

## Project structure

```
src/
  lib/
    store.js          data layer: profiles, habits, completions, streaks, stickers
    notifications.js  offline local notification scheduler
    iconMap.js         maps semantic icon names to lucide-react components
  components/
    Icon.jsx, Avatar.jsx, Header.jsx, BottomNav.jsx
  screens/
    Login.jsx, Tasks.jsx, Streaks.jsx, Stickers.jsx,
    Profile.jsx, ManageHabits.jsx, EditHabit.jsx
  App.jsx              routing + state
  index.css            design tokens (light/dark) + global styles
```
