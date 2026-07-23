# Book Reading Tracker

Interactive Kanban reading tracker built with React 19, Vite, Tailwind CSS v4, and SortableJS.

## Features

- **Three Reading Shelves**: `To Read`, `Reading`, and `Completed` with drag-and-drop plus accessible keyboard move buttons.
- **Persistence & Export**: Automatic `localStorage` saving and one-click JSON backup export.
- **Search, Filter & Stats**: Filter by title, author, or shelf and track overall completion percentage.
- **Shelf Sorting**: Sort displayed books by manual order, highest rating, or title (`A–Z`) with screen-reader status announcements.
- **Star Ratings & Duplicate Protection**: Rate books `1–5` and block duplicate titles within the same shelf.

## Scripts

```bash
npm install
npm run dev     # Start local Vite dev server
npm run lint    # Run ESLint
npm test        # Run node:test unit suite
npm run build   # Build production bundle
```
