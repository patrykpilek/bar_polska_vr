# Game Events Rules

Per-game events with email RSVP. Moderators create events; published
events email-invite approved members, who RSVP yes/no via a tokenised
link without logging in.

## Models
- GameEvent: game_id, created_by, title, description, starts_at, ends_at,
  max_attendees (informational only — never blocks), status (GameEventStatus),
  SoftDeletes. Scopes: published, upcoming, past. Relations: game, creator, rsvps.
- GameEventRsvp: game_event_id, user_id, token (unique 40-char), response
  (RsvpResponse), responded_at, token_expires_at, invitation_sent_at.
  booted() creating hook auto-generates token + sets token_expires_at = event starts_at.
  belongsTo relation is `event` (NOT gameEvent) — factories use ->for($event, 'event').
  Unique [game_event_id, user_id].

## Enums
- GameEventStatus: Draft/Published/Cancelled (label(), badgeVariant(), values())
- RsvpResponse: Pending/Yes/No (Polish label(): Oczekuje/Będę/Nie będę)

## Authorization
- GameEventPolicy view/update/delete: games.update permission OR game.created_by
- Create/index authorized on parent Game via GamePolicy::moderate

## Actions (app/Actions/Games)
- CreateGameEvent — creates; dispatches SendEventInvitations when published
- UpdateGameEvent — draft→published dispatches invitations; published→published
  queues GameEventUpdated to existing invitees (tokens/responses preserved)
- CancelGameEvent — sets Cancelled, queues GameEventCancelled to invitees
- RecordRsvpResponse — sets response + responded_at (idempotent)

## Job & Mail
- SendEventInvitations (ShouldQueue, tries=3): event-centric. firstOrCreate rsvp
  per approved member, sends GameEventInvitation only where invitation_sent_at IS
  NULL, then stamps it. This gating prevents duplicate emails on re-publish/edit.
- SendMemberEventInvitations (ShouldQueue, tries=3): member-centric counterpart.
  Dispatched by ApproveGameMembership when a join request is APPROVED — backfills
  an rsvp (firstOrCreate) for that one member across the game's published+upcoming
  events, then sends ONE combined digest (MemberEventInvitations) covering only the
  events still missing invitation_sent_at, and stamps them. Fixes late-joiners who
  missed events published before they joined (no rsvp = invisible on /dashboard +
  no email). No-op when the game has no upcoming events; skips email if member
  email is null but still backfills rsvps.
- Markdown mailables (resources/views/mail/events/*): invitation, updated, cancelled,
  member-digest (combined, @foreach over events). Polish long date via
  FormatsEventDate trait (Carbon isoFormat pl, ucfirst):
  "Poniedziałek, 14 lipca 2025, godz. 10:00". CTA buttons success/error colors.
- token_expires_at = event.starts_at is auto-set by GameEventRsvp::booted() on
  create, so it is correct no matter WHEN the rsvp is created (publish vs late approval).

## Routes
Auth (dashboard.games.events.*, under dashboard/games/{game:slug}, create before {event}):
  index, create, store, show, edit, update, destroy (destroy = cancel + soft delete)
Public (no auth): GET events/rsvp/{token} (events.rsvp), POST (events.rsvp.update)
  Email CTAs use GET ?response=yes|no; dashboard + page toggle use POST.

## Frontend
- Pages: Dashboard/Games/Events/{Index,Create,Edit,Show}, Events/Rsvp (standalone, no AppLayout)
- Components (components/games/events): event-form, event-card, rsvp-buttons,
  rsvp-summary, event-status-badge, events-skeleton
- Show page defers rsvps. lib/format-date.ts adds formatPolishLongDateTime().
- Types in types/games.ts: GameEvent, GameEventSummary, GameEventRsvpDetail,
  RsvpCounts, RsvpResponse, GameEventStatus, DashboardUpcomingEvent

## RSVP page states (RsvpController)
valid | invalid (bad token) | expired (now >= token_expires_at) | cancelled.
Only `valid` records a response.

## Token expiry
token_expires_at = event starts_at. Link dead once event begins.
