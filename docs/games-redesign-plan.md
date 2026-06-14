Here is Claude's plan:

---

Games Section — Tournament-Styled Redesign + Community Features (Frontend-led Plan)

Context

The base Games module already exists and is implemented (schema, Game model, public GameController, admin DataTable, and current public pages Games/Index.tsx, Games/Show.tsx, Games/Suggest.tsx on the light SiteShell). This plan is a redesign of the public Games experience to match the visual language of
resources/js/pages/Tournament.tsx (dark, full-bleed, indigo accents, Polish copy), plus a richer game detail page with shadcn Tabs and a community membership concept.

Three product decisions were confirmed:
1. Membership = approval workflow (Join → Request Pending → Joined). The current games.interest toggle is instant; the pending/approve flow needs new backend (spec'd here as a prerequisite, built during implementation).
2. Spec the backend for Meetings and Guides (no models/tables exist today) alongside the frontend.
3. Dark theme via forced .dark context — wrap public Games pages in <div className="dark …"> so token-based shadcn components (Card, Tabs, Badge, Avatar) render dark automatically (tokens defined in resources/css/app.css under .dark), matching Tournament's bg-gray-900 / indigo-500 palette with minimal
   custom classes.

Intended outcome: /games and /games/{slug} look and feel like the Tournament pages, the detail page organizes content into six tabs, and authenticated users can request to join a game's community.

Key reference files (reuse / template)

- Visual template: resources/js/pages/Tournament.tsx (dark chrome, hero, article cards, footer, headlessui mobile menu, heroicons)
- Current pages to redesign: resources/js/pages/Games/Index.tsx, Games/Show.tsx
- Reusable components: resources/js/components/markdown.tsx, image-gallery.tsx, youtube-embed.tsx, game-status-badge.tsx, site-shell.tsx (light — superseded for these pages)
- shadcn UI: components/ui/tabs.tsx (supports variant="line"), card.tsx, avatar.tsx (Avatar/AvatarImage/AvatarFallback/AvatarGroup/AvatarGroupCount), badge.tsx, skeleton.tsx, button.tsx, select.tsx, dialog.tsx, sheet.tsx
- Hooks/util: hooks/use-flash.ts, use-mobile.tsx (useIsMobile), use-initials.tsx, use-current-url.ts; lib/utils.ts (cn), lib/format-date.ts (formatRelativeDate)
- Backend: app/Http/Controllers/Pages/GameController.php (index/show), app/Models/Game.php, app/Actions/Games/ToggleGameInterest.php, database/migrations/…create_game_user_table.php, routes/web.php (games.*), app/Policies/GamePolicy.php
- Theme tokens: resources/css/app.css (.dark { … }, --radius, color tokens)

 ---
1. Architecture Overview

- Extract the Tournament chrome (header + headlessui mobile menu + footer) into a reusable PublicLayout so Games pages share Tournament's exact look; the navigation array's dead # links become real Wayfinder routes (home(), games.index(), tournament, etc.).
- Force dark theme at the layout root (className="dark bg-gray-900 min-h-screen"); use token-based shadcn components inside (they resolve to dark), reserving raw gray-800 / indigo-500 / white/10 utilities for chrome to match Tournament 1:1.
- Detail page = hero + controlled shadcn Tabs (variant="line"), tab value synced to a ?tab= query param for deep links; heavy tabs stream via Inertia v2 deferred props with Skeleton fallbacks.
- Membership is a small client state machine (guest | none | pending | member) driven by a membership prop, backed by a new game_memberships table.

Route structure

┌─────────────────────────────────┬────────────────────────────────────────────┬────────────────────────────────────────────────────────┬─────────────────────────┐
│              Route              │                   Method                   │                        Purpose                         │         Status          │
├─────────────────────────────────┼────────────────────────────────────────────┼────────────────────────────────────────────────────────┼─────────────────────────┤
│ games.index                     │ GET /games                                 │ Redesigned dark list (hero, search, featured, grid)    │ exists, redesign        │
├─────────────────────────────────┼────────────────────────────────────────────┼────────────────────────────────────────────────────────┼─────────────────────────┤
│ games.show                      │ GET /games/{game:slug}                     │ Redesigned detail + tabs; deferred props per heavy tab │ exists, redesign        │
├─────────────────────────────────┼────────────────────────────────────────────┼────────────────────────────────────────────────────────┼─────────────────────────┤
│ games.membership.store          │ POST /games/{game:slug}/membership         │ Request to join (creates pending)                      │ new                     │
├─────────────────────────────────┼────────────────────────────────────────────┼────────────────────────────────────────────────────────┼─────────────────────────┤
│ games.membership.destroy        │ DELETE /games/{game:slug}/membership       │ Leave / cancel request                                 │ new                     │
├─────────────────────────────────┼────────────────────────────────────────────┼────────────────────────────────────────────────────────┼─────────────────────────┤
│ admin.games.memberships.approve │ POST                                       │ Moderator approves a pending request                   │ new (optional, phase 3) │
├─────────────────────────────────┼────────────────────────────────────────────┼────────────────────────────────────────────────────────┼─────────────────────────┤
│ guides detail (optional)        │ GET /games/{game:slug}/guides/{guide:slug} │ Guide article page                                     │ new (phase 5, optional) │
└─────────────────────────────────┴────────────────────────────────────────────┴────────────────────────────────────────────────────────┴─────────────────────────┘

The existing games.interest toggle is superseded by membership; keep it during transition or remove once membership ships.

Component hierarchy (detail page)

PublicLayout (dark chrome: header + mobile menu + footer)
└─ Games/Show
├─ GameHero        (cover image, title, short_description, JoinCommunityButton →right)
└─ GameTabs (shadcn Tabs, ?tab synced)
├─ DescriptionTab → <Markdown/>
├─ MeetingsTab    → MeetingCard[]  (deferred)
├─ GalleryTab     → <ImageGallery/>
├─ VideosTab      → <YouTubeEmbed/>[]
├─ MembersTab     → MemberList (AvatarGroup + paginated, deferred)
└─ GuidesTab      → GuideCard[]   (deferred)

 ---
2. /games List Page

Redesign Games/Index.tsx to the Tournament aesthetic (keep existing controller data: games: PaginatedData<Game>, filters.search).

- Hero: copy Tournament's hero block (bg-linear-to-b from-indigo-950/10, skewed decorative panel, h2 "Gry VR" + muted subtitle). New component GamesHero (or inline). Responsive py-32 sm:py-40.
- Search: shadcn Input (dark via tokens) under the hero, max-w-sm, debounced router.get(gamesIndex(), { search }, { preserveState, replace }) (current behavior reused).
- Featured games: top strip (e.g., most-interested or newest 3) rendered as large Tournament-style article cards (flex flex-col lg:flex-row, rounded-2xl cover + inset-ring-white/10). New FeaturedGames + GameCard. Data: add a small featured prop to index() (e.g.,
  Game::approved()->orderByDesc('interested_…')->take(3)); falls back to hiding the section if empty.
- Games grid: responsive grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 of GameCard (cover thumb via cover_thumb_url, name, short_description line-clamp, interested/member count badge). Card uses Tournament's image treatment + <Link href={show(game.slug)}>.
- Empty state: centered muted message + "Suggest a game" CTA (games.suggest) when games.data empty.
- Loading: GameCard Skeleton grid for any deferred featured; main grid is server-rendered (no skeleton needed) but search uses preserveState so no flash.
- Responsive: cards stack on mobile; grid 2-up at sm, 3-up at lg; hero text scales text-4xl sm:text-5xl.

New components: GamesHero, FeaturedGames, GameCard. Reused: Input, Button, Badge, Link, Skeleton.

 ---
3. /games/{slug} Detail Page

Redesign Games/Show.tsx. Controller show() currently passes game, gallery, interestedUsers, isInterested; extend it (see §12 backend).

- Header / GameHero: large cover (aspect-[21/9] or Tournament rounded-2xl + ring), h1 title, short_description, and Join Community button aligned right (flex items-start justify-between, wraps on mobile so the button drops below the title). Status/meta line (member count, created-by) under the title.
- Content / GameTabs: shadcn Tabs variant="line", controlled value synced to ?tab; default description. TabsList is horizontally scrollable on mobile (overflow-x-auto), or swapped for a Select under sm via useIsMobile().
- Mobile: hero stacks (cover → title → button full-width); tabs become a scrollable strip or Select; tab panels are single-column.

New: GameHero, GameTabs, JoinCommunityButton, one component per tab (below). Reused: Tabs*, Markdown, ImageGallery, YouTubeEmbed, Avatar*, Badge, Skeleton, Button.

 ---
4. Membership Architecture (approval workflow)

Frontend state machine (useMembership hook, derived from a membership prop { status: 'none' | 'pending' | 'member' } + auth.user):

┌──────────────────┬──────────┬────────────────────────────────────────────────────┬─────────────────────────────────────────────────────────────┐
│      Viewer      │ UI state │                       Button                       │                           Action                            │
├──────────────────┼──────────┼────────────────────────────────────────────────────┼─────────────────────────────────────────────────────────────┤
│ Guest            │ guest    │ "Dołącz do społeczności"                           │ <Link href={login()}> (with intended redirect back to game) │
├──────────────────┼──────────┼────────────────────────────────────────────────────┼─────────────────────────────────────────────────────────────┤
│ Auth, not member │ none     │ "Dołącz do społeczności" (primary, indigo)         │ router.post(membership.store(slug)) → optimistic pending    │
├──────────────────┼──────────┼────────────────────────────────────────────────────┼─────────────────────────────────────────────────────────────┤
│ Pending          │ pending  │ "Oczekuje na akceptację" (disabled, clock/spinner) │ optional cancel via membership.destroy                      │
├──────────────────┼──────────┼────────────────────────────────────────────────────┼─────────────────────────────────────────────────────────────┤
│ Member           │ member   │ "Jesteś członkiem ✓" + leave (secondary/dropdown)  │ router.delete(membership.destroy(slug))                     │
└──────────────────┴──────────┴────────────────────────────────────────────────────┴─────────────────────────────────────────────────────────────┘

- Loading: button shows Spinner, disabled during request (processing).
- Success: useFlash() toast ("Wysłano prośbę o dołączenie" / "Dołączono"); state updates from refreshed membership prop (preserveScroll).
- Error: useFlash() error toast; revert optimistic state.
- Backend prerequisite (spec, §12): game_memberships table with status (pending|approved), requested_at, approved_at, approved_by; Game::memberships() / members() relations; MembershipController (store/destroy) + optional moderator approve; GamePolicy/permission gate for approval.

 ---
5. Tabs Architecture (shadcn Tabs)

Controlled Tabs (value/onValueChange ↔ ?tab query via router.get(show(slug), { tab }, { preserveState, preserveScroll, only: [] }) or local state + history). Loading strategy: Description/Gallery/Videos ship in the initial payload (already available); Members, Meetings, Guides use Inertia::defer() so
they stream after first paint, each wrapped in its own Skeleton. Counts (members, meetings, guides) ship eagerly for tab labels/badges.

┌─────────────┬───────────────────────────┬──────────────────────────────┬────────────────────┬───────────────────────────┐
│     Tab     │          Purpose          │            Layout            │       Reused       │            New            │
├─────────────┼───────────────────────────┼──────────────────────────────┼────────────────────┼───────────────────────────┤
│ Description │ Long game description     │ prose Markdown               │ Markdown           │ DescriptionTab            │
├─────────────┼───────────────────────────┼──────────────────────────────┼────────────────────┼───────────────────────────┤
│ Meetings    │ Upcoming sessions/events  │ cards                        │ Card, RelativeDate │ MeetingsTab, MeetingCard  │
├─────────────┼───────────────────────────┼──────────────────────────────┼────────────────────┼───────────────────────────┤
│ Gallery     │ Screenshots               │ responsive grid + lightbox   │ ImageGallery       │ GalleryTab (thin wrapper) │
├─────────────┼───────────────────────────┼──────────────────────────────┼────────────────────┼───────────────────────────┤
│ Videos      │ YouTube embeds            │ responsive grid              │ YouTubeEmbed       │ VideosTab                 │
├─────────────┼───────────────────────────┼──────────────────────────────┼────────────────────┼───────────────────────────┤
│ Members     │ Community members         │ avatar grid + paginated list │ Avatar*, Badge     │ MembersTab, MemberList    │
├─────────────┼───────────────────────────┼──────────────────────────────┼────────────────────┼───────────────────────────┤
│ Guides      │ Community guides/articles │ card grid                    │ Card, Badge        │ GuidesTab, GuideCard      │
└─────────────┴───────────────────────────┴──────────────────────────────┴────────────────────┴───────────────────────────┘

Future extensions: Meetings→RSVP; Guides→detail pages + categories/search; Members→roles/leaderboard; Videos→playlists.

 ---
6. Description Tab

- Render game.full_description (Markdown) via existing Markdown component; wrap in a constrained max-w-3xl prose container; muted body (text-gray-300/400 resolved via tokens in dark).
- Rich content already supported by Markdown (headings, lists, bold/italic/code, sanitized links). Empty state: short muted "Brak opisu" line.
- Responsive: single column, comfortable line length.

7. Meetings Tab — new backend

- Cards over table (mobile-first): MeetingCard shows title, starts_at (RelativeDate + exact), platform/location, capacity, and a join/RSVP link (future). Upcoming first; past collapsed/hidden.
- Backend: game_meetings table (game_id FK, title, description, starts_at, ends_at?, location/platform, capacity?, url?), Meeting model belongsTo(Game), factory + seeder; show() provides meetings as a deferred prop (upcoming, ordered).
- Empty state: muted "Brak nadchodzących spotkań" + (if member/admin) CTA placeholder. Mobile: single-column cards.

8. Gallery Tab

- Reuse ImageGallery (responsive 2/3/4-col thumb grid + Dialog lightbox). Already lazy (loading="lazy"), uses thumb_url for grid and url (web) for lightbox.
- Performance: thumbnails are medialibrary thumb (≈400px WebP); lightbox uses web (≈1600px). Lightbox already a11y-guarded with hidden DialogTitle.
- Empty state: hide tab content with muted "Brak zdjęć".

9. Videos Tab

- VideosTab maps game.video_ids → YouTubeEmbed (privacy youtube-nocookie, aspect-video, lazy). Grid grid-cols-1 md:grid-cols-2 gap-4.
- Empty state: muted "Brak filmów". Future: playlists / featured trailer pinned on top.

10. Members Tab — uses membership data

- Header: member count + AvatarGroup (overlapping avatars + AvatarGroupCount "+N").
- List: paginated MemberList (avatar initials via useInitials, name, joined date). Load via deferred prop; paginate with Inertia (or InfiniteScroll for nicer mobile).
- Mobile: avatars wrap; list is single-column rows. Empty state: "Bądź pierwszym członkiem" + Join button.

11. Guides Tab — new backend

- Card layout (GuideCard: cover/icon, title, excerpt, author, RelativeDate). Grid sm:grid-cols-2.
- Backend: game_guides table (game_id, title, slug, excerpt, body markdown, author_id, published_at), Guide model belongsTo(Game); show() provides guides deferred; optional guide detail route/page rendering Markdown.
- Search/filter: future (client filter on title/tags). Empty state: muted "Brak poradników" + suggest CTA (future).

 ---
12. Component & Folder Architecture

Extract from Tournament (shared chrome):
resources/js/layouts/
public-layout.tsx          # dark wrapper (.dark bg-gray-900) + header + footer + Head
resources/js/components/public/
public-header.tsx          # nav + auth links (Wayfinder routes, not '#')
public-mobile-menu.tsx     # headlessui Dialog (from Tournament)
public-footer.tsx          # CTA + social (from Tournament)
public-nav.ts              # nav item config
Optionally refactor Tournament.tsx to consume PublicLayout too (removes duplication) — recommended but not required.

New Games components:
resources/js/pages/Games/Index.tsx         # redesigned (dark)
resources/js/pages/Games/Show.tsx          # redesigned (hero + tabs)
resources/js/components/games/
games-hero.tsx  featured-games.tsx  game-card.tsx
game-hero.tsx   game-tabs.tsx       join-community-button.tsx
member-list.tsx meeting-card.tsx    guide-card.tsx
tabs/{description,meetings,gallery,videos,members,guides}-tab.tsx
resources/js/hooks/use-membership.ts

Reused as-is: Markdown, ImageGallery, YouTubeEmbed, GameStatusBadge, ui/tabs, ui/card, ui/avatar, ui/badge, ui/skeleton, ui/button, ui/input, ui/select, RelativeDate, use-flash, use-mobile, use-initials, cn.

Superseded: site-shell.tsx (light) for Games pages → replaced by dark PublicLayout (keep for any other light public use, or migrate later).

Types (resources/js/types/games.ts): extend Game; add
export type MembershipStatus = 'none' | 'pending' | 'member';
export type GameMembership = { status: MembershipStatus };
export type GameMeeting = { id:number; title:string; description:string|null; starts_at:string; location:string|null; url:string|null; capacity:number|null };
export type GameGuide = { id:number; title:string; slug:string; excerpt:string|null; author:GameUserSummary|null; published_at:string|null };
export type GameMember = GameUserSummary & { joined_at:string; avatar_url?:string|null };
Page Props (GamesShowProps): game, membership, eager gallery/videoIds, deferred meetings?, members? (paginated), guides?, and counts.

Backend to spec/build (chosen scope):
- Migrations: create_game_memberships_table, create_game_meetings_table, create_game_guides_table.
- Models: GameMembership(or pivot)/Meeting/Guide with Game relations; Game::members(), meetings(), guides(), membershipFor(user).
- Controllers: MembershipController (store/destroy, optional admin approve); extend GameController@show to pass membership + deferred meetings/members/guides + counts; optional GuideController@show.
- Routes (§Route structure), GamePolicy/permissions for approval, factories + seeders for Meetings/Guides/Members.

 ---
13. UX Recommendations

- Mobile: PublicLayout reuses Tournament's headlessui drawer; tabs become a scrollable TabsList (overflow-x-auto, snap) or a Select under sm; hero button goes full-width.
- Accessibility: shadcn Tabs provides roving-tabindex/aria; keep focus-visible:outline-indigo-500 (Tournament pattern); images need real alt; lightbox already has hidden DialogTitle; membership button announces state via text, not color alone.
- Loading/Skeletons: deferred tabs (Members/Meetings/Guides) each render Skeleton cards while fetching; membership button shows Spinner.
- Empty states: every tab has a muted, friendly Polish empty message; list page shows empty + suggest CTA.
- Error states: useFlash() toasts (already wired via HandleInertiaRequests flash); optimistic membership reverts on error.
- Performance: Inertia::defer() for heavy tabs; medialibrary thumb/web conversions; loading="lazy" images; code-split tab components; youtube-nocookie lazy iframes; preserveState/preserveScroll on tab + search navigations.

 ---
14. Implementation Roadmap (suggested order)

1. Chrome: extract PublicLayout + public-header/mobile-menu/footer from Tournament.tsx; wire real nav routes; force .dark. (frontend only)
2. List redesign: rebuild Games/Index.tsx (hero, search, featured, grid, empty) on PublicLayout using existing index() data (+ optional featured prop).
3. Detail shell: rebuild Games/Show.tsx with GameHero + GameTabs; wire Description / Gallery / Videos to existing data; Members interim from current interest pivot; Meetings/Guides as empty shells. Verify dark theme + tabs + ?tab deep-link.
4. Membership backend + UI: game_memberships migration/model/controller/routes/policy + factories; show() passes membership + deferred members; build JoinCommunityButton + useMembership + MembersTab/MemberList; admin approve (optional).
5. Meetings: migration/model/factory/seeder; deferred meetings prop; MeetingsTab + MeetingCard.
    3. Detail shell: rebuild Games/Show.tsx with GameHero + GameTabs; wire Description / Gallery / Videos to existing data; Members interim from current interest pivot; Meetings/Guides as empty shells. Verify dark theme + tabs + ?tab deep-link.
    4. Membership backend + UI: game_memberships migration/model/controller/routes/policy + factories; show() passes membership + deferred members; build JoinCommunityButton + useMembership + MembersTab/MemberList; admin approve (optional).
    5. Meetings: migration/model/factory/seeder; deferred meetings prop; MeetingsTab + MeetingCard.
    6. Guides: migration/model/factory/seeder; deferred guides prop; GuidesTab + GuideCard; optional guide detail page.
    7. Polish: skeletons, empty/error states, mobile tab UX (Select fallback), a11y pass, perf (defer/lazy), then tests + build.

   Verification

    - npx tsc --noEmit clean; npx eslint clean (4-space, named exports, type-imports); vendor/bin/pint --dirty for any PHP.
    ---
    13. UX Recommendations

    - Mobile: PublicLayout reuses Tournament's headlessui drawer; tabs become a scrollable TabsList (overflow-x-auto, snap) or a Select under sm; hero button goes full-width.
    - Accessibility: shadcn Tabs provides roving-tabindex/aria; keep focus-visible:outline-indigo-500 (Tournament pattern); images need real alt; lightbox already has hidden DialogTitle; membership button announces state via text, not color alone.
    - Loading/Skeletons: deferred tabs (Members/Meetings/Guides) each render Skeleton cards while fetching; membership button shows Spinner.
    - Empty states: every tab has a muted, friendly Polish empty message; list page shows empty + suggest CTA.
    - Error states: useFlash() toasts (already wired via HandleInertiaRequests flash); optimistic membership reverts on error.
    - Performance: Inertia::defer() for heavy tabs; medialibrary thumb/web conversions; loading="lazy" images; code-split tab components; youtube-nocookie lazy iframes; preserveState/preserveScroll on tab + search navigations.

    ---
    14. Implementation Roadmap (suggested order)

    1. Chrome: extract PublicLayout + public-header/mobile-menu/footer from Tournament.tsx; wire real nav routes; force .dark. (frontend only)
    2. List redesign: rebuild Games/Index.tsx (hero, search, featured, grid, empty) on PublicLayout using existing index() data (+ optional featured prop).
    3. Detail shell: rebuild Games/Show.tsx with GameHero + GameTabs; wire Description / Gallery / Videos to existing data; Members interim from current interest pivot; Meetings/Guides as empty shells. Verify dark theme + tabs + ?tab deep-link.
    4. Membership backend + UI: game_memberships migration/model/controller/routes/policy + factories; show() passes membership + deferred members; build JoinCommunityButton + useMembership + MembersTab/MemberList; admin approve (optional).
    5. Meetings: migration/model/factory/seeder; deferred meetings prop; MeetingsTab + MeetingCard.
    6. Guides: migration/model/factory/seeder; deferred guides prop; GuidesTab + GuideCard; optional guide detail page.
    7. Polish: skeletons, empty/error states, mobile tab UX (Select fallback), a11y pass, perf (defer/lazy), then tests + build.

   Verification

    - npx tsc --noEmit clean; npx eslint clean (4-space, named exports, type-imports); vendor/bin/pint --dirty for any PHP.
    - npm run build succeeds (new pages enter the Vite manifest).
    - Pest: extend tests/Feature/Games/GamePublicTest.php (membership request → pending → approved → member; guests redirected to login; tab data/visibility); add feature tests for new MembershipController, Meetings, Guides; reuse withoutVite() pattern. Optional Pest browser smoke: visit('/games') and
      visit('/games/{slug}') → assertNoJavaScriptErrors(), switch tabs, exercise Join button states.
    - Manual (composer run dev): /games and /games/{slug} render in the dark Tournament style; tabs switch and deep-link via ?tab; Join shows guest→pending→member transitions with toasts; deferred tabs show skeletons then content; mobile drawer + scrollable tabs work.

