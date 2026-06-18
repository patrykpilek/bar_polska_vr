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

## Games page (/dashboard/games) — moved content
1. My Games (all users):
   - memberGames: DashboardGameCard[] (status=approved). Group `myGames`.
     Member cards include upcoming_events[] (published+upcoming events the user
     was invited to) with their RSVP token + response → inline RsvpButtons.
     Eager-loaded in DashboardController to avoid N+1. See events.md.
   - pendingGames: DashboardGameCard[] (status=pending). Group `myGames`.
   - Components: components/games/dashboard/{my-game-card,game-cover}*
2. Moderated Games (only if user moderates at least one game):
   - moderatedGames: ModeratedGameCard[]. Group `moderated`.
   - Shows pending membership count as badge
   - Card links to manage, members, and events (dashboard.games.events.index)
Always pair deferred props with skeleton components.

## Sub-pages (auth + verified)
- dashboard/games/{slug}/manage → GameManagementController
  Edit/update game content + media, destroyMedia
  Guard: game owner OR games.update permission
  Page: Dashboard/Games/Manage (tabs: Informacje/Galeria/Filmy/Poradniki)

- dashboard/games/{slug}/members → GameMembershipManagementController
  Approve/reject/remove membership requests
  Guard: game owner OR manageMemberships policy
  Page: Dashboard/Games/Members

## TypeScript Types
- DashboardGameCard — member/pending game card data
- ModeratedGameCard — moderated game management card data
- PendingMembership — pending request with user details
- GameMemberDetail — approved member with joined_at
- OverviewUpcomingEvent — overview event card (event + game name/slug + rsvp)
- ActivityItem — membership-event activity row (type + type_label + game + date)
- PendingRequestsSummary — { pending_count } for the Quick Access card

## Tests
- Dashboard/DashboardPageTest.php — overview (moderatesGames, upcomingEvents,
  recentActivity, pendingSummary)
- Dashboard/DashboardGamesPageTest.php — /dashboard/games (memberGames,
  pendingGames, moderatedGames)