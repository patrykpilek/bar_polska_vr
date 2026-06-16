---
paths:
  - "resources/js/**"
---

# Frontend Rules

## Component Library
- shadcn-style primitives in resources/js/components/ui/
- @radix-ui/* + @headlessui/react for primitives
- lucide-react + @tabler/icons-react + @heroicons/react for icons
- cn() from lib/utils.ts for className merging (clsx + tailwind-merge)

## Always Reuse These Components
- media-uploader.tsx — file input with preview for cover/gallery
- markdown.tsx — safe markdown renderer (URL sanitized)
- relative-date.tsx — relative time with exact tooltip
- game-status-badge.tsx — GameStatus colored badge
- youtube-embed.tsx — nocookie privacy-friendly iframe
- image-gallery.tsx — grid + dialog lightbox
- alert-error.tsx — deduped error string list
- games/game-creator-byline.tsx — creator avatar (useInitials) + name + role

## TypeScript Rules
- Strict mode, no any types ever
- Named exports only (no default exports except page components)
- Props interfaces defined above component
- Types in resources/js/types/ (index.ts, games.ts, auth.ts, navigation.ts)
- PaginatedData<T> from types/index.ts

## Wayfinder Routes
Import from @/actions/ (controllers) or @/routes/ (named routes).
Never hardcode URLs.
Always activate wayfinder-development skill when using routes.

## Inertia v3 Patterns
- Deferred props: Inertia::defer() paired with skeleton components
- Inertia::lazy() REMOVED — use Inertia::optional() instead
- router.cancelAll() (not router.cancel())
- useForm for forms with validation errors
- preserveState + preserveScroll on filter/sort navigations

## Forms
- Never use HTML <form> tag — use Inertia <Form> component or useForm
- AlertDialog for all destructive confirmations (never confirm())
- Sonner toasts for all feedback (never alert())

## Conventions
- 4 spaces indentation
- Polish copy for all user-facing text
- English copy for admin panel
- Skeleton components for all deferred/loading states
- use-initials hook for avatar initials (never manual string slicing)

## Public Home Page (`/`)
- Does NOT use PublicLayout. Self-composes
  `pages/Home/{Index,HomeHeader,HomeMain,HomeFooter}.tsx` (Index = route page,
  default export; the other three are named exports). Controller renders `Home/Index`.
- HomeHeader reuses `publicNavItems` + `PublicMobileMenu` and adds active-state
  highlighting via `useCurrentUrl`. HomeFooter is simple (nav links + social +
  copyright); the Facebook/Discord CTA lives in HomeMain's "Dołącz do
  społeczności" section, not the footer.
- Dark-only (Index wraps children in `dark min-h-screen bg-gray-900`).

## Image Fallbacks
- Missing storage images fall back to `public/images/placeholder.svg`
  (dark-themed) via `asset('images/placeholder.svg')`. Never reference external
  placeholder services.

## lib/ Utilities
- lib/utils.ts — cn(), toUrl()
- lib/format-date.ts — relative/exact date formatting + formatPolishLongDateTime
  ("Poniedziałek, 14 lipca 2025, godz. 10:00", date-fns pl locale)
- lib/export-csv.ts — CSV build/download for admin tables
- lib/session-display.tsx — session metadata display helper
- lib/game-categories.ts — GAME_CATEGORY_LABELS (Polish) + GAME_CATEGORIES
  (Select options); mirrors PHP GameCategory enum