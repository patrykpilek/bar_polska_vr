---
paths:
  - "database/**"
  - "app/Models/**"
---

# Database Rules

## Key Tables Summary
- users: soft deletes, 2FA columns, last_login_at, spatie roles
  last_activity_at is computed withMax over sessions (NOT a column)
- sessions: string PK, user_id indexed, last_activity (unix timestamp)
- games: soft deletes, status default pending, created_by + approved_by FKs
  created_by NOT nullable (restrictOnDelete) — every game has a creator
  category nullable string (GameCategory enum cast); legacy rows may be null
  Index: [status, created_at]
- game_user: interest pivot, unique [user_id, game_id]
- game_memberships: unique [game_id, user_id], index [game_id, status]
  Columns: status default pending, requested_at, approved_at, approved_by
- game_meetings: index [game_id, starts_at]
- game_guides: unique [game_id, slug], index [game_id, published_at]
- game_events: soft deletes, status default draft, game_id (cascade) +
  created_by (restrict) FKs. Index [game_id, starts_at], [status, starts_at]
- game_event_rsvps: unique [game_event_id, user_id], token unique. Columns:
  response default pending, responded_at, token_expires_at, invitation_sent_at.
  Model relation to event is `event` (factories: ->for($event, 'event'))
- game_membership_events: append-only log, no updated_at
  $timestamps = false on model, only created_at
- media: spatie medialibrary standard

## Model Conventions
- SoftDeletes on: User, Game
- CarbonImmutable is default date class (AppServiceProvider)
- Enums in app/Enums/ (string-backed)
- Actions in app/Actions/ (single-responsibility, injected into controllers)
- Shared validation rules via traits in app/Concerns/

## Query Patterns
- No raw DB:: — use Model::query() and Eloquent relationships
- Eager load to prevent N+1
- Soft-delete-aware: withTrashed/onlyTrashed in admin controllers
- game_memberships uses firstOrCreate for membership requests
- New membership requests log event only when freshly created (wasRecentlyCreated)

## Seeding
DatabaseSeeder order:
1. RolesAndPermissionsSeeder (roles: admin/moderator/user + permissions)
2. 100 users + admin (admin@barpolskavr.com)
3. Games + meetings + guides factories