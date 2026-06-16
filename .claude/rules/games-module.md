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

## Public Game Show Page (Games/Show.tsx)
- Deferred props: members, meetings, guides
- Tabs: Description (public), rest requires membership
- Components: components/games/tabs/*, components/games/community/*
- Skeletons: games/community/community-skeleton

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