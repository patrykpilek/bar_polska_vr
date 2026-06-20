---
paths:
  - "resources/js/pages/Games/**"
  - "resources/js/components/games/**"
  - "app/Models/Game*"
  - "app/Http/Controllers/**Game*"
  - "app/Actions/Games/**"
---

# Games Module Rules

## Status Workflow
pending → approved | rejected
Only approved games publicly visible.
Non-approved games 404 unless owner or permitted user.

## Game Model Key Facts
- HasMedia (spatie medialibrary), SoftDeletes
- Media collections: cover (single), gallery (multiple)
- Conversions: thumb (400w webp), web (1600w webp), non-queued
- Casts: video_links→array, status→GameStatus, approved_at→datetime
- Appends: cover_url, cover_thumb_url, video_ids (extracted YouTube IDs)
- Scopes: approved, pending, rejected, search
- Static: extractYoutubeId()
- Slugs auto-generated uniquely including against soft-deleted rows

## Membership Workflow
1. User requests → game_memberships status=pending
2. Game moderator (creator or games.update permission) approves/rejects
3. Every transition logged to game_membership_events (append-only)
4. use-membership hook: guest | none | pending | member states
5. On APPROVAL, ApproveGameMembership dispatches SendMemberEventInvitations to
   backfill rsvps + email the new member the game's already-published upcoming
   events (see .claude/rules/events.md). Approve path is shared by dashboard +
   admin controllers, so one action covers both.

## Creator Is A Member (the moderator)
- When a game becomes approved the creator gets an approved game_memberships
  row, so they are always counted/listed as a member. Created in BOTH approval
  paths: ApproveGame (pending→approved) and CreateGame when status=Approved
  (admin direct create). Both use firstOrCreate (idempotent on re-approve).
- Backfill migration 2026_06_16_144259 added the row for pre-existing approved
  games. members_count (withCount/loadCount('members')) now includes the creator.
- Show page members DTO includes is_moderator (member.id === game.created_by);
  frontend labels Moderator vs Członek.

## Per-Game Moderator
NOT a spatie role — identified by Game.created_by === user
OR user has games.update permission (admin/system moderator)
GamePolicy::moderate and manageMemberships check both conditions

## Media Uploads
Validation: image, mimes jpg/jpeg/png/webp, max 4096
Trait: app/Concerns/GameValidationRules.php
Component: resources/js/components/media-uploader.tsx
Controllers: addMedia($file)->toMediaCollection(...)
Single delete: destroyMedia with model ownership check

## Key Routes (auth + verified)
- GET/POST games/suggest — suggest new game (CreateGame action)
- GET/PUT/DELETE games/{slug}/edit — owner edits pending suggestion
- POST games/{slug}/interest — ToggleGameInterest (approved only)
- POST/DELETE games/{slug}/membership — GameMembershipController

## Route Collision Prevention
games/suggest declared BEFORE {game:slug} wildcard in web.php

## Suggest Game Page (Games/Suggest.tsx)
- Auth+verified page; uses `AppLayout` (same chrome as /dashboard), NOT the old
  SiteShell (SiteShell is now unused — only ex-consumer). Breadcrumbs Panel ›
  Zaproponuj grę; explicit `<Head title="Zaproponuj grę" />` (AppLayout adds none).
- All copy Polish. useForm + store() action, forceFormData; cover/gallery via
  MediaUploader; YouTube links one-per-line → video_links[].
- Reached via "Zaproponuj grę" CTA in the /dashboard/games header (see dashboard.md).

## Public Game Index Page (Games/Index.tsx)
- Two-section layout inside the decorative skewed hero:
  Section 1 = first 3 games as single-column "image left / content right" cards
  (game-list-card.tsx); Section 2 = remaining games in a 2-col grid
  (game-grid-card.tsx). Split applies ONLY on page 1 with no search; otherwise
  all results render in the 2-col grid. Empty state when no games.
- GameController@index returns a ->through() DTO (NOT raw models): id, name,
  slug, short_description, category (enum value|null), cover_url,
  cover_thumb_url, members_count, creator{id,name,role}. Eager-loads
  ['media','creator.roles'] + withCount('members') (no N+1).
- creator.role = highest spatie role (admin>moderator>user, ucfirst) via
  private GameController::creatorRoleLabel().
- Cards show: cover, "N członków", category pill (Polish label, omitted when
  null), title Link, short_description, creator byline (avatar+name+role).
- Shared: components/games/game-creator-byline.tsx (Avatar+useInitials).
  Category labels: lib/game-categories.ts (GAME_CATEGORY_LABELS/GAME_CATEGORIES).
- Full-width live search (preserveState+replace) + Button pager. No suggest CTA.
- Removed components: GameCard, FeaturedGames, game-list-item (superseded).

## Game Category
- GameCategory enum (app/Enums): string-backed, Polish label(), values().
  Cases: Action/Adventure/Shooter/Rhythm/Puzzle/Sports/Simulation/Fitness/
  Horror/Social/Other.
- games.category nullable column, cast on Game model, in #[Fillable].
- Validated via shared GameValidationRules::gameContentRules() (nullable
  Rule::enum) — covers public Suggest/Update + admin Store/Update requests.
- Editable in: Games/Suggest, Admin/Games/create-game-dialog, Admin/Games/Edit
  (category <Select> from GAME_CATEGORIES). Set in CreateGame action + both
  update() controllers + GameFactory.

## Public Game Show Page (Games/Show.tsx)
- Deferred props: members, events, guides
- Tabs (game-tabs.tsx): desktop = custom <nav> matching Tailwind UI ref
  02-tabs-with-underline-and-icons (border-b-2 indigo-400 active + lucide icon),
  buttons call handleChange; content still via Radix <Tabs value>/<TabsContent>.
  <Select> on mobile; ?tab= deep-link sync via replaceState. Order Opis/
  Spotkania/Galeria/Filmy/Członkowie/Poradniki.
- Spotkania (events-tab.tsx): vertical timeline feed (Tailwind UI feed ref 03)
  of upcoming PUBLISHED GameEvents (->published()->upcoming()). Each item:
  creator avatar (GameEvent.creator, eager-loaded withTrashed) + Clapperboard
  cinema badge + RelativeDate(created_at) + formatPolishLongDateTime(starts_at).
  Deferred prop is `events` (NOT meetings); DTO id/title/description/starts_at/
  created_at/author{id,name}. Type GameEventFeedItem in types/games.ts.
  Test: GameEventShowTest. (GameMeeting model/feed is no longer surfaced here.)
- Galeria: image-gallery.tsx = image-only grid, 2 per row (aspect-10/7),
  reusing its own Dialog lightbox (thumb in grid, web url enlarged).
- Członkowie (members-tab.tsx): AvatarGroup (max 5 + overflow) + {count} członków,
  then horizontal role cards (Moderator/Członek via member.is_moderator).
- meeting-card.tsx is now UNUSED (superseded by the feed) — left in place.
- Skeletons: games/community/community-skeleton, plus per-tab skeletons

## Enums
- GameStatus: Pending/Approved/Rejected (label(), badgeVariant(), values())
- MembershipStatus: Pending/Approved
- MembershipEventType: Requested/Approved/Rejected/Left/Removed (Polish label())

## Reference Files
- app/Http/Controllers/Pages/GameController.php — public controller
- app/Actions/Games/CreateGame.php — action pattern example
- app/Actions/Games/ApproveGame.php — approval with cover check
- app/Policies/GamePolicy.php — mixed permission + ownership policy
- app/Concerns/GameValidationRules.php — shared validation rules trait
- resources/js/components/game-status-badge.tsx — status badge
- resources/js/components/youtube-embed.tsx — privacy-friendly embed
- resources/js/components/image-gallery.tsx — grid + dialog lightbox
- resources/js/components/markdown.tsx — safe markdown renderer