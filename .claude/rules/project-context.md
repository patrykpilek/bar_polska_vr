# BarPolskaVr — Project Context

VR gaming social platform for Polish Oculus Quest 3/3S players.
Public marketing site + games catalog + per-game communities + 
user dashboard + admin panel.

## Language
- User-facing copy: Polish (flash messages, nav, emails)
- Admin panel: English
- Mixed in game internals

## Key Packages (beyond Boost defaults)
- spatie/laravel-permission ^8 — roles/permissions
  Middleware aliases: role, permission, role_or_permission (bootstrap/app.php)
- spatie/laravel-medialibrary ^11 — game cover/gallery (WebP conversions)
- intervention/image ^4 — image manipulation backend
- @tanstack/react-table — admin data tables
- sonner — toast notifications
- date-fns — date formatting
- @heroicons/react, @tabler/icons-react, lucide-react — icons

## Roles (spatie)
- admin — full system access including /admin panel
- moderator — system-level moderator
- user — default role

Per-game moderator: tracked via Game.created_by (NOT spatie role)
GamePolicy::moderate allows games.update permission OR created_by === user

## Shared Props (HandleInertiaRequests)
name, logoMain, auth.{user,roles,permissions}, sidebarOpen, flash

## Flash Messages Pattern
Controllers: ->with('success'|'error', 'Polish message')
Frontend: useFlash() hook → sonner toasts
Copy is usually Polish.

## Key Hooks (always reuse, never recreate)
- use-appearance.tsx — light/dark/system theme (cookie + localStorage)
- use-can.ts — { can(permission), hasRole(role) } from auth props
- use-flash.ts — sonner toasts from flash.success/flash.error
- use-membership.ts — join/leave game community (guest/none/pending/member)
- use-initials.tsx — avatar initials
- use-mobile.tsx — 768px breakpoint
- use-current-url.ts — nav active state

## Layouts
- app-layout.tsx — ALL authenticated user pages
- admin-layout.tsx — ALL admin panel pages
- PublicLayout — dark theme wrapper for public pages

## Dates
- CarbonImmutable is the default Date implementation (AppServiceProvider)
- Frontend: relative-date.tsx component, lib/format-date.ts

## Theme
- Cookie `appearance` (light/dark/system) read by HandleAppearance middleware
- `appearance` and `sidebar_state` cookies are NOT encrypted
- Client: use-appearance hook

## Production Guards
- Destructive DB commands prohibited in production
- Strong password rules only in production (AppServiceProvider::configureDefaults)

## What's NOT Built Yet
- Meetings: REMOVED (game_meetings table + GameMeeting model dropped, dead
  duplicate of game_events). Game "interest" (game_user) also REMOVED;
  admin games table shows a Members count instead.
- Guides CRUD (model exists, no authoring routes)
- Groups feature (permissions seeded, no implementation)
- Public nav trimmed to Główna + Gry (Turnieje/Spotkania/Poradniki removed;
  Tournament page/route/controller deleted)
- routes/api.php does not exist
