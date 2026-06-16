---
paths:
  - "resources/js/pages/Dashboard/**"
  - "resources/js/components/games/dashboard/**"
  - "app/Http/Controllers/Pages/Dashboard**"
  - "app/Http/Controllers/Pages/GameManagement**"
  - "app/Http/Controllers/Pages/GameMembership**"
---

# Dashboard Rules

Route: GET /dashboard | Middleware: auth + verified
Controller: Pages\DashboardController@index

## Deferred Prop Groups
- Group myGames: memberGames + pendingGames
- Group moderated: moderatedGames
Always pair deferred props with skeleton components.

## Dashboard Sections
1. My Games (all users):
   - memberGames: DashboardGameCard[] (status=approved)
     Member cards include upcoming_events[] (published+upcoming events the user
     was invited to) with their RSVP token + response → inline RsvpButtons.
     Eager-loaded in DashboardController to avoid N+1. See events.md.
   - pendingGames: DashboardGameCard[] (status=pending)
   - Components: components/games/dashboard/*

2. Moderated Games (only if user moderates at least one game):
   - moderatedGames: ModeratedGameCard[]
   - Shows pending membership count as badge
   - Card links to manage, members, and events (dashboard.games.events.index)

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