export type GameStatus = 'pending' | 'approved' | 'rejected';

export type GameCategory =
    | 'action'
    | 'adventure'
    | 'shooter'
    | 'rhythm'
    | 'puzzle'
    | 'sports'
    | 'simulation'
    | 'fitness'
    | 'horror'
    | 'social'
    | 'other';

export type GameCardCreator = {
    id: number;
    name: string;
    role: string;
};

export type PublicGameCard = {
    id: number;
    name: string;
    slug: string;
    short_description: string | null;
    category: GameCategory | null;
    cover_url: string | null;
    cover_thumb_url: string | null;
    members_count: number;
    creator: GameCardCreator;
};

export type GameMedia = {
    id: number;
    url: string;
    thumb_url: string | null;
    sort_order?: number;
};

export type GameUserSummary = {
    id: number;
    name: string;
};

export type MembershipStatus = 'none' | 'pending' | 'member';

export type GameMembership = {
    status: MembershipStatus;
};

export type GameMember = GameUserSummary & {
    is_moderator: boolean;
};

export type MembershipEventType =
    | 'requested'
    | 'approved'
    | 'rejected'
    | 'left'
    | 'removed';

export type MembershipEvent = {
    type: MembershipEventType;
    created_at: string;
    actor_name: string | null;
};

export type GameMemberUser = {
    id: number;
    name: string;
    email: string;
};

export type PendingMembership = {
    id: number;
    user: GameMemberUser;
    requested_at: string | null;
};

export type GameMemberDetail = {
    id: number;
    user: GameMemberUser;
    joined_at: string | null;
    events: MembershipEvent[];
};

export type GameMeeting = {
    id: number;
    title: string;
    description: string | null;
    starts_at: string;
    location: string | null;
    url: string | null;
    capacity: number | null;
};

export type GameEventFeedItem = {
    id: number;
    title: string;
    description: string | null;
    starts_at: string;
    created_at: string;
    author: GameUserSummary;
};

export type GameGuide = {
    id: number;
    title: string;
    slug: string;
    excerpt: string | null;
    author: GameUserSummary | null;
    published_at: string | null;
};

export type GameEventStatus = 'draft' | 'published' | 'cancelled';

export type RsvpResponse = 'pending' | 'yes' | 'no';

export type RsvpCounts = {
    yes: number;
    no: number;
    pending: number;
    total: number;
};

export type GameEvent = {
    id: number;
    title: string;
    description: string | null;
    starts_at: string;
    ends_at: string | null;
    max_attendees: number | null;
    status: GameEventStatus;
};

export type GameEventSummary = GameEvent & {
    rsvp_counts: RsvpCounts;
};

export type GameEventRsvpDetail = {
    id: number;
    user: GameMemberUser;
    response: RsvpResponse;
    responded_at: string | null;
};

export type DashboardUpcomingEvent = {
    id: number;
    title: string;
    starts_at: string;
    token: string;
    response: RsvpResponse;
};

export type OverviewUpcomingEvent = {
    id: number;
    title: string;
    starts_at: string;
    game_name: string;
    game_slug: string;
    token: string;
    response: RsvpResponse;
};

export type ActivityItem = {
    id: number;
    type: MembershipEventType;
    type_label: string;
    game_name: string;
    game_slug: string;
    created_at: string;
};

export type PendingRequestsSummary = {
    pending_count: number;
};

export type DashboardGameCard = {
    id: number;
    name: string;
    slug: string;
    cover_thumb_url: string | null;
    short_description: string | null;
    members_count: number;
    upcoming_events?: DashboardUpcomingEvent[];
};

export type ModeratedGameCard = {
    id: number;
    name: string;
    slug: string;
    cover_thumb_url: string | null;
    members_count: number;
    pending_count: number;
};

export type Game = {
    id: number;
    name: string;
    slug: string;
    short_description: string | null;
    category?: GameCategory | null;
    full_description: string | null;
    cover_url: string | null;
    cover_thumb_url: string | null;
    video_ids: string[];
    video_links: string[] | null;
    status: GameStatus;
    interested_users_count?: number;
    members_count?: number;
    is_interested?: boolean;
    creator?: GameUserSummary | null;
    approver?: GameUserSummary | null;
    approved_at: string | null;
    created_at: string;
    updated_at: string;
    deleted_at: string | null;
    [key: string]: unknown;
};
