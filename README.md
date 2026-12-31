# Midway Companion

Interactive companion and strategy hub for **Dota 2: Midway of Madness** (Dark Carnival).

- **Live site**: https://masencod.github.io/midway-companion/
- **Repository**: https://github.com/Masencod/midway-companion

## Features

- **31-hero cheat sheets**: Win rates, Dec 10 trend deltas, best/worst allies, interactive 15-level (and 24-level Invoker) skill builds, shop unlock schedules, searchable item values, souvenirs, augments, and all 16 NPC strategies.
- **Dota 2 Liquipedia tooltips**: Viewport-clamped tooltips for heroes, abilities (with Midway of Madness changes, Scepter, and Shard notes), items, antiques, souvenirs, 4-tier augment scaling, NPCs, blessings, and bosses.
- **Playing now cockpit**: Fast mid-match reference for your active hero.
- **Optimal blessing allocator**: Interactive 8x8 blessing tree planner backed by controlled win-rate regression.
- **Antique collection tracker**: Persistent local checklist with next-best hero recommendations and JSON import/export.
- **Meta & math guide**: Difficulty scaling, boss HP growth, shop RNG, and reroll cost calculator.

## Local Development

```bash
npm install
npm run dev      # http://127.0.0.1:5173
npm run build    # Type-check and build production bundle to dist/
npm run preview  # Preview dist/ locally
```

## Deployment

Pushes to `main` automatically build and deploy to GitHub Pages via `.github/workflows/deploy.yml`.

## Data Attribution

Win-rate analytics sourced from thewondercow's Midway of Madness study (859M datapoints, 197,473 games). Hero stats, abilities, items, and tooltips sourced from Dota 2 Liquipedia and Patch 7.42a game data.
