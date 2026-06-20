# BarPolskaVr

VR gaming social platform for Polish Oculus Quest 3/3S players.
Public marketing site + games catalog + per-game communities + 
user dashboard + admin panel.

Read /tailwind-ui/README.md for available UI component patterns.

## Language
- User-facing copy: **Polish**
- Admin panel copy: **English**

## Layouts
- `app-layout.tsx` — ALL authenticated user pages. Its `app-header.tsx` logo
  links to `home()` (`/`), not the dashboard. Public-style page like
  Games/Suggest (auth+verified) also uses this layout — SiteShell is retired.
- `admin-layout.tsx` — ALL admin panel pages
- Dashboard is two pages (both DashboardController, see .claude/rules/dashboard.md):
  `/dashboard` = OVERVIEW (page `dashboard`: upcoming events, recent activity,
  moderator Quick Access gated by non-deferred `moderatesGames`, games shortcut);
  `/dashboard/games` = unified My Games list (page `Dashboard/Games/Index`):
  one deduplicated grid of every approved game the user relates to, each card
  adapting to role moderator/member/pending. Nav: Panel + Moje gry. Login lands
  on /dashboard.
- `PublicLayout` — wrapper for ALL public pages (Home, Games index + show).
  Theme-responsive (light + dark): `min-h-screen bg-white dark:bg-gray-900`
  follows the global `<html>.dark` set by the appearance toggle (NO forced
  `dark` class anymore). Public pages + their components use EXPLICIT light/dark
  Tailwind pairs (`bg-white dark:bg-gray-900`, `text-gray-900 dark:text-white`,
  `text-gray-600 dark:text-gray-400`, `border-gray-200 dark:border-gray-700`),
  NOT semantic tokens — every element carries both a light and a `dark:` class.
  See `.claude/rules/frontend.md` for the full pair table + exceptions (accent
  buttons, the dark logo-cloud band, and shared `ui/*` primitives stay as-is).
  Wraps shared `PublicHeader` + `<main>` + `PublicFooter`
  (components/public). Header + mobile menu include an `AppearanceToggle`
  (Sun/Moon). Header/footer reuse `publicNavItems` + `PublicMobileMenu`.
- Home page (`/`) uses PublicLayout — `pages/Home/Index.tsx` renders
  `<PublicLayout><HomeMain/></PublicLayout>` (HomeMain root is a fragment, not
  `<main>`, since the layout supplies it). Controller renders `Home/Index`.
- `error-layout.tsx` — shared split-with-image layout for ALL error pages
  (`pages/errors/{401,403,404,500,503}.tsx`; codes whitelisted in
  `bootstrap/app.php`). Preview locally at `/error/{code}` (web.php renders the
  Inertia page directly, so 500 shows even with APP_DEBUG=true). Props
  `code/title/description/
  extraLinks?`. Left panel = AppLogoIcon + code + Polish title/description +
  home link + footer nav (Strona główna + Przeglądaj gry + extraLinks); fixed
  top-right `AppearanceToggle`. Right panel = full-height image swapped via
  CSS (`block dark:hidden` / `hidden dark:block`), served from
  `/storage/images/errors/error-{light,dark}.jpg` with `placeholder.svg`
  onError fallback. Rendered by `bootstrap/app.php` exception handler.

## Before Starting Any Task
1. Check `.claude/rules/` — relevant rules load automatically
   based on the files you work with.
2. Run `php artisan route:list` to verify existing routes.
3. Check sibling files for conventions before creating new ones.

## Reference Implementations
Before building a new admin page → read `Admin/Games/Index.tsx`
Before building a new public page → read `Games/Index.tsx` (uses `PublicLayout`)
Before building a new controller → read `AdminGameController.php`
Before building a new policy → read `GamePolicy.php`
Before building a new action → read `Actions/Games/CreateGame.php`
Before building a queued mailable flow → read `Jobs/SendEventInvitations.php`
  + `Mail/GameEventInvitation.php` (see `.claude/rules/events.md`)

## Always Use These (never recreate)
- `useFlash()` — sonner toasts from Laravel flash
- `useCan()` — permission/role checks
- `useInitials()` — avatar initials
- `useAppearance()` — light/dark theme
- `cn()` — className merging (lib/utils.ts)
- `lib/export-csv.ts` — CSV export for admin tables
- `lib/format-date.ts` — date formatting (incl. `formatPolishLongDateTime`)

## Critical Rules
- No hardcoded URLs — Wayfinder routes only (`@/actions/`, `@/routes/`)
- No `any` types — TypeScript strict mode
- No `<form>` HTML tag — use Inertia `<Form>` or `useForm`
- No `alert()` / `confirm()` — use Sonner toasts + AlertDialog
- No `DB::` — use `Model::query()` and Eloquent
- No N+1 queries — always eager load
- `belongsTo` to a SoftDeletes model (e.g. Game→creator/User) returns null
  when the related row is trashed — use `withTrashed()` on eager loads when
  display needs it (Game always has a creator row via restrictOnDelete FK)
- Bulk routes ALWAYS before resource routes in web.php
- Always use Form Requests for validation
- Always use Policies for authorization
- Every change needs a test
- A game's creator is always an approved member (the moderator): both
  ApproveGame and CreateGame(status=Approved) firstOrCreate that membership,
  so members_count/members include them. Never re-add it manually.

## Game Events (built — see .claude/rules/events.md)
- Per-game events with email RSVP. Moderators CRUD events under
  dashboard/games/{slug}/events; publishing emails approved members who
  RSVP yes/no via tokenised public link (events/rsvp/{token}, no auth).
- Models GameEvent + GameEventRsvp; enums GameEventStatus, RsvpResponse.
- Member dashboard cards show upcoming events with inline RSVP buttons.
- Public game Show page "Spotkania" tab shows upcoming PUBLISHED events as a
  feed (events-tab.tsx); see .claude/rules/games-module.md.

## What's Not Built Yet
- Meetings: REMOVED. game_meetings table + GameMeeting model dropped (dead
  duplicate of game_events); "Spotkania" surfaces are GameEvents.
- Game "interest" (game_user pivot): REMOVED. Superseded by game_memberships;
  admin games table shows a Members count instead.
- Guides CRUD (model exists, no UI)
- Groups feature (permissions seeded, no implementation)
- Public nav is now just Główna + Gry (Turnieje/Spotkania/Poradniki removed;
  Tournament page + route + controller deleted)
