export type GameStatus = 'pending' | 'approved' | 'rejected';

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

export type GameMember = GameUserSummary;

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

export type GameGuide = {
    id: number;
    title: string;
    slug: string;
    excerpt: string | null;
    author: GameUserSummary | null;
    published_at: string | null;
};

export type Game = {
    id: number;
    name: string;
    slug: string;
    short_description: string | null;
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
