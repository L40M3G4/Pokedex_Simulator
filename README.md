# Pokedex Simulator

A React + Vite Pokédex project that renders a custom Pokédex UI, supports search/sort/browse across the full PokéAPI master list, and shows a rich detail page with type matchup analysis.
Link to site: https://pokedex-simulator.vercel.app/

## Tech Stack

- React 19
- Vite 7
- ESLint 9
- Native `fetch` against PokéAPI

## Main Features

- Fetches a master Pokémon list from PokéAPI (`limit=10000`) on app load.
- Main catalogue view with:
	- Name + ID search (supports numeric IDs and `#` prefix).
	- Sort toggle (`Name` / `ID`).
	- Incremental loading (`Load More`).
	- Card sprites with multi-source fallback for missing sprite fields.
	- Top fade effect that appears only after scrolling starts.
- Detail view with:
	- Artwork, description, types, size info, abilities.
	- Two-column info panel in row 3.
	- Nested stats list.
	- Moves column.
	- Computed type matchups:
		- Strong Against
		- Weak Against
		- Resistant to
		- Vulnerable to
- Keyboard navigation in detail view:
	- `Esc` closes details.
	- `←` / `→` navigate previous/next Pokémon by ID order.

## Project Structure

```text
src/
	App.jsx                  # App shell and page switching
	main.jsx                 # React entry point (StrictMode)
	index.css                # Global styles/fonts
	components/
		cards.jsx              # Card component + per-card data fetch
		cards.css              # Card styling
	pages/
		mainPage.jsx           # Catalogue/search/sort/load-more view
		mainPage.css           # Main page styling
		detailedPage.jsx       # Detail page data/model + rendering
		detailedPage.css       # Detail page styling
	assets/                  # UI SVGs, backgrounds, decorative images
```

## Data Flow Overview

1. `App.jsx` fetches the global Pokémon list (`name`, `url`) once.
2. `MainPage.jsx` filters/sorts/slices that list for display.
3. Each `Cards` item fetches full Pokémon details for its own card metadata (ID, types, sprite).
4. Selecting a card opens `DetailedPage.jsx` for a specific ID.
5. `DetailedPage.jsx` fetches:
	 - Pokémon endpoint for base detail data.
	 - Species endpoint for flavor/biology fields.
	 - Type endpoints for matchup calculations.

## Important Behavior Notes

### Sprite fallback logic

Card sprites use this fallback chain:

1. `sprites.front_default`
2. `sprites.other.official-artwork.front_default`
3. `sprites.other.home.front_default`
4. `sprites.other.dream_world.front_default`

This helps display forms that lack `front_default`.

### Form fallback for abilities/moves

If a form Pokémon (name contains `-`, e.g. some special forms) has empty abilities or moves, `DetailedPage.jsx` fetches the base-name Pokémon and fills missing abilities/moves from that base form.

### StrictMode alert behavior (development)

The detail page currently shows an `alert(...)` on mount. In React StrictMode (enabled in `main.jsx`), mount effects can run more than once in development, so the alert may appear multiple times during dev.

## Getting Started

### Prerequisites

- Node.js 18+
- npm 9+

### Install

```bash
npm install
```

### Run development server

```bash
npm run dev
```

### Build for production

```bash
npm run build
```

### Preview production build

```bash
npm run preview
```

### Lint

```bash
npm run lint
```

## Scripts

- `npm run dev` - Start Vite dev server
- `npm run build` - Create production build
- `npm run preview` - Preview production build locally
- `npm run lint` - Run ESLint

## API Endpoints Used

- Master list:
	- `https://pokeapi.co/api/v2/pokemon?limit=10000`
- Per Pokémon:
	- `https://pokeapi.co/api/v2/pokemon/{id or name}`
- Species (from Pokémon payload):
	- `pokemon.species.url`
- Type data (from Pokémon payload):
	- `pokemon.types[*].type.url`

## Styling / UI Notes

- The app uses a custom Pokédex frame (`assets/pokedex_ui.svg`) with an overlay content window.
- Typography for headers and Pokémon names uses the `Jersey 10` display font.
- Scrollbars are selectively hidden/customized in several areas for themed UI consistency.

## Customization Guide

- Change initial visible card count in `MainPage.jsx` (`visibleCount` default).
- Adjust search behavior in `MainPage.jsx` (`filteredList` memo logic).
- Tweak row-3 detail layout in `detailedPage.css` (`.detail-row-3-*` selectors).
- Remove or replace the detail alert in `DetailedPage.jsx` if you prefer a non-blocking hint.

## Troubleshooting

### Search by ID not working

Ensure `MainPage.jsx` still includes ID-based filtering logic (`idString` and `paddedId` checks).

### Missing sprite on cards

Check `cards.jsx` fallback chain and verify the selected sprite fields exist in PokéAPI response.

### Empty abilities/moves for a form

This can happen in raw PokéAPI form entries. The project includes base-form fallback logic in `DetailedPage.jsx`.

### Push rejected on GitHub (`non-fast-forward`)

Your remote likely has existing commits. Rebase/pull before push:

```bash
git fetch origin
git pull --rebase origin main
git push -u origin main
```

## License

This project currently has no explicit license file. Add one if you plan to distribute it publicly.
