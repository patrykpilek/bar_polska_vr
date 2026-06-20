---
paths:
  - "resources/js/pages/Dashboard/**"
  - "resources/js/components/games/dashboard/**"
  - "app/Http/Controllers/Pages/Dashboard**"
  - "app/Http/Controllers/Pages/GameManagement**"
  - "app/Http/Controllers/Pages/GameMembership**"
---

# Dashboard Rules

Two pages, both auth + verified, both on Pages\DashboardController:
- GET /dashboard (name `dashboard`) → @index — OVERVIEW page (page `dashboard`)
- GET /dashboard/games (name `dashboard.games`) → @games — MY/MODERATED GAMES
  (page `Dashboard/Games/Index`). Declared BEFORE the dashboard.games.{slug}
  wildcard group. Wayfinder exports it as `games` from `@/routes/dashboard`.
Login/Fortify `home` stays /dashboard (the overview).
Nav (app-header + app-sidebar mainNavItems): Panel → dashboard(), Moje gry →
dashboardGames(). Sub-page breadcrumbs: Panel › Moje gry › {game} › …

## Overview page (/dashboard)
Non-deferred prop:
- moderatesGames: bool (exists query) — gates the Quick Access section so
  non-moderators never see an empty skeleton.
Deferred props (each paired with its own skeleton):
- upcomingEvents: OverviewUpcomingEvent[] — published+upcoming events from games
  the user is an approved member of AND has an RSVP for; limit 5; inline
  RsvpButtons (token+response). Eager-loads game + user's rsvp (no N+1).
- recentActivity: ActivityItem[] — the user's own GameMembershipEvent history
  (newest first, limit 10); type_label from MembershipEventType->label() (Polish);
  RelativeDate timestamp + lucide icon per type.
- pendingSummary: { pending_count } — pending requests across the user's approved
  moderated games (rendered only when moderatesGames).
Plus a static GamesShortcutCard → dashboardGames().
Components: components/games/dashboard/{overview-events,activity-list,
pending-summary-card,games-shortcut-card}.tsx.

## Games page (/dashboard/games) — unified list
- Header row carries a "Zaproponuj grę" CTA (outline Button + Plus icon →
  Wayfinder `suggest()`), right-aligned desktop / full-width mobile. ONLY entry
  point to /games/suggest (NOT on the overview page).
- Single deferred prop `games: UserGameCard[]` (group `games`), built by
  DashboardController::userGames(). ONE deduplicated grid of every APPROVED game
  the user relates to: created (moderator), approved member, or pending request.
  One query (approved + created_by OR whereHas memberships), eager-loads
  media/user-membership/events+rsvps + withCount members & pending_count — no
  N+1. Ordered by role priority (moderator>member>pending) then name.
- Per-game `role` resolved server-side: created_by===user → moderator (wins even
  when an approved membership row also exists, so no duplication); else approved
  membership → member; else → pending.
- Card components/games/dashboard/user-game-card.tsx adapts on `role`:
  - moderator: Moderator badge (+ `{n} oczekujących` when pending_count>0),
    inline upcoming-event RSVP, actions Zarządzaj grą/Prośby o dołączenie/
    Wydarzenia (manage, members, events).
  - member: Członek badge, inline upcoming-event RSVP, Zobacz społeczność (show).
  - pending: Oczekuje na akceptację badge, short_description, Anuluj prośbę
    (router.delete GameMembershipController@destroy).
- upcoming_events[] (published+upcoming events the user was invited to, RSVP
  token+response → RsvpButtons) included for moderator+member, [] for pending.
- Reuses game-cover.tsx. Always pair deferred props with skeleton components.

## Sub-pages (auth + verified)
- dashboard/games/{slug}/manage → GameManagementController
  Edit/update game content + media, destroyMedia
  Guard: game owner OR games.update permission
  Page: Dashboard/Games/Manage (tabs: Informacje/Galeria/Filmy/Poradniki)

- dashboard/games/{slug}/members → GameMembershipManagementController
  Approve/reject/remove membership requests
  Guard: game owner OR manageMemberships policy
  Page: Dashboard/Games/Members
  Creator is NOT removable: members DTO marks the creator row (is_creator =
  user_id === created_by, set in PresentsGameCommunity::membersData); frontend
  hides "Usuń" and shows a "Założyciel" badge instead; remove() in BOTH
  GameMembershipManagementController + Admin\AdminGameMembershipController
  rejects with back()->with('error','Nie można usunąć założyciela grupy.').
  (approve/reject never hit the creator — their row is always Approved.)

## TypeScript Types
- UserGameCard — unified card data (role + members_count + pending_count +
  upcoming_events); UserGameRole = 'moderator'|'member'|'pending'
- PendingMembership — pending request with user details
- GameMemberDetail — approved member with joined_at + is_creator flag
- OverviewUpcomingEvent — overview event card (event + game name/slug + rsvp)
- ActivityItem — membership-event activity row (type + type_label + game + date)
- PendingRequestsSummary — { pending_count } for the Quick Access card

## Tests
- Dashboard/DashboardPageTest.php — overview (moderatesGames, upcomingEvents,
  recentActivity, pendingSummary)
- Dashboard/DashboardGamesPageTest.php — /dashboard/games (unified `games` prop:
  role resolution, dedup, role ordering, member upcoming_events, exclusions)