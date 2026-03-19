# Repository Map and Essential Code Guide

## Scope
This document maps the full repository structure, excluding generated/vendor directories such as node_modules and internal Git metadata.

## Full Repository Map

```text
pokedex_1/
|- .gitignore
|- eslint.config.js
|- index.html
|- LICENSE
|- package-lock.json
|- package.json
|- README.md
|- vite.config.js
|- public/
|  |- vite.svg
|- src/
|  |- App.css
|  |- App.jsx
|  |- index.css
|  |- main.jsx
|  |- assets/
|  |  |- bg_pokemon.jpg
|  |  |- card.svg
|  |  |- desc.svg
|  |  |- info.svg
|  |  |- load_more_0.svg
|  |  |- load_more_1.svg
|  |  |- load_more_2.svg
|  |  |- more_info.svg
|  |  |- picture.svg
|  |  |- pokedex_ui.svg
|  |  |- react.svg
|  |  |- search_field.svg
|  |  |- sort_button.svg
|  |- components/
|  |  |- cards.css
|  |  |- cards.jsx
|  |- pages/
|  |  |- detailedPage.css
|  |  |- detailedPage.jsx
|  |  |- mainPage.css
|  |  |- mainPage.jsx
```

## Essential Code Explanations

### index.html
Purpose: The Vite HTML shell.

How it works:
- Declares a root mount node (`<div id="root"></div>`).
- Loads the React entry module from `src/main.jsx`.
- Defines viewport/meta tags and page title.

### package.json
Purpose: Project metadata, scripts, and dependency manifest.

How it works:
- Scripts:
  - `dev`: starts Vite development server.
  - `build`: creates production bundle.
  - `preview`: previews production build locally.
  - `lint`: runs ESLint.
- Runtime dependencies: React and React DOM.
- Dev dependencies: Vite, React plugin, ESLint stack.

### vite.config.js
Purpose: Vite configuration.

How it works:
- Imports and enables the React plugin via `defineConfig`.
- Keeps build setup minimal and standard for React + Vite.

### eslint.config.js
Purpose: ESLint flat config.

How it works:
- Applies recommended JS rules plus React Hooks and React Refresh lint rules.
- Targets JS/JSX files.
- Sets browser globals and modern ECMAScript parser options.
- Ignores `dist`.
- Customizes `no-unused-vars` to allow names matching `^[A-Z_]`.

### src/main.jsx
Purpose: React app bootstrap.

How it works:
- Imports global CSS.
- Creates React root from `#root`.
- Renders `App` inside `StrictMode` for extra development checks.

### src/App.jsx
Purpose: Top-level app orchestration and page switching.

How it works:
- Fetches full Pokemon master list (`limit=10000`) once on mount.
- Stores app-wide state:
  - `allPokemonList` for all entries.
  - `isLoading` for startup loading state.
  - `selectedPokemonId` to toggle main/detail pages.
  - `isMusicOn` and iframe ref for background music control.
- Builds ordered numeric ID list from API URLs with `useMemo`.
- Handles left/right navigation in detail view by moving within sorted IDs.
- Renders:
  - Loading text while startup fetch is running.
  - `MainPage` when no Pokemon is selected.
  - `DetailedPage` when a Pokemon is selected.
- Embeds a hidden YouTube iframe and sends postMessage commands (`playVideo`, `pauseVideo`, `unMute`) to control playback.

### src/pages/mainPage.jsx
Purpose: Main Pokedex catalog experience.

How it works:
- Receives `masterList` and selection callback from `App`.
- Local UI state:
  - `search` input.
  - `visibleCount` for incremental paging.
  - `sortBy` toggle (`name` or `id`).
  - `hasScrolledList` to enable top-fade styling once scrolled.
- Extracts Pokemon numeric ID from each entry URL.
- Computes filtered results with `useMemo`:
  - Name search.
  - ID search.
  - Zero-padded ID search (for forms like `001`).
  - Optional `#` prefix normalization.
- Computes sorted list with `useMemo` by selected sort mode.
- Resets visible count and top-fade when search/sort changes.
- Renders a card grid using `Cards`.
- Adds a load-more row to reveal 10 additional cards each click.

### src/components/cards.jsx
Purpose: Reusable Pokemon card renderer.

How it works:
- Accepts lightweight `pokemon` item (`name`, `url`) and `onClick`.
- Fetches per-card detail payload from `pokemon.url` to get richer data:
  - Official ID.
  - Sprite.
  - Types.
- Builds display values:
  - Capitalized name.
  - Padded display ID (`#001` style).
  - Type list text (`fire / flying` style).
- Uses sprite fallback chain so cards still render when one sprite source is missing.
- Renders an interactive button card that forwards click events to parent selection logic.

### src/pages/detailedPage.jsx
Purpose: Full Pokemon detail screen with matchup analysis.

How it works:
- Input props:
  - `pokemonId`: selected Pokemon identifier.
  - `onClose`: close detail view.
  - `onNavigateByDelta`: keyboard navigation callback.
- Adds keyboard controls:
  - `Escape` closes.
  - Left arrow goes to previous Pokemon.
  - Right arrow goes to next Pokemon.
- Fetches base Pokemon detail endpoint.
- If a form Pokemon has empty abilities/moves, attempts base-name fallback fetch and hydrates missing lists.
- Fetches species endpoint for flavor text and biological metadata.
- Computes type matchup model:
  - Offensive relations (`strongAgainst`, `weakAgainst`) from type damage relations.
  - Defensive multipliers across all Pokemon types.
  - Derives `resistantTo` (multiplier < 1) and `vulnerableTo` (multiplier > 1).
- Memoizes English flavor text extraction and cleanup.
- Renders detail layout with:
  - Artwork panel.
  - Description/core facts block.
  - Stats, species metadata, moves, and computed matchup lists.

### src/index.css
Purpose: Global visual baseline and theme defaults.

How it works:
- Imports display font (Jersey 10) and sets typography variables.
- Applies root-level font rendering defaults.
- Styles body and creates blurred background image layer.
- Defines base element styles for anchors, headings, and buttons.
- Includes light-scheme overrides.

### src/App.css
Purpose: Shell layout and app-level visual structure.

How it works:
- Centers app container and constrains Pokedex frame width.
- Places hidden background music iframe.
- Positions global music toggle button.
- Defines the overlay area that sits inside the Pokedex SVG screen cutout.
- Keeps overflow clipped so content remains inside the visual device frame.
- Contains some leftover Vite starter classes (`logo`, `card`, `read-the-docs`).

### src/pages/mainPage.css
Purpose: Main catalog layout and controls styling.

How it works:
- Defines two-row grid (toolbar + scrollable catalog).
- Styles search and sort controls with themed SVG backgrounds.
- Formats card grid as a 3-column scroll container.
- Implements custom scrollbar visuals.
- Adds optional top-fade mask after scrolling starts.
- Styles load-more action row and icon button.

### src/components/cards.css
Purpose: Individual card look and card hitbox behavior.

How it works:
- Styles each card container with fixed visual dimensions and rounded framing.
- Defines sprite frame and image sizing.
- Styles metadata text blocks (name, id, type).
- Creates full-card clickable hitbox layer using an SVG background.

### src/pages/detailedPage.css
Purpose: Detail screen grid layout and typography spacing.

How it works:
- Defines multi-row/column layout for sprite panel and info panels.
- Styles row 2 text card and row 3 decorative panel (`more_info.svg`).
- Creates two-column content section in row 3.
- Hides row 3 scrollbar while preserving scroll behavior.
- Styles nested stats list and long move text region.

## Non-Essential or Generated Files
- `package-lock.json`: npm-generated lockfile for deterministic installs.
- `public/vite.svg`: static Vite asset.
- `src/assets/*`: image and SVG resources used by UI styling and icons.
- `LICENSE`: legal/license metadata.
- `README.md`: project documentation and usage notes.

## Notes
- `src/components/cards.css` references `../assets/card_hitbox.svg`, but that file is not currently present in `src/assets` in this repository snapshot.
