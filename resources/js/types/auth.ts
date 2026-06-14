export type User = {
    id: number;
    name: string;
    email: string;
    role: string;
    avatar?: string;
    email_verified_at: string | null;
    two_factor_enabled?: boolean;
    created_at: string;
    updated_at: string;
    deleted_at: string | null;
    two_factor_confirmed_at: string | null;
    last_login_at: string | null;
    last_activity_at: string | null;
    [key: string]: unknown;
};

export type Auth = {
    user: User;
    roles: string[];
    permissions: string[];
};

export type UserSession = {
    id: string;
    ip_address: string | null;
    user_agent: string | null;
    device: 'Desktop' | 'Mobile' | 'Tablet' | 'Unknown';
    browser: string;
    os: string;
    location: string;
    login_at: string | null;
    last_activity: string;
    is_current_device: boolean;
};

export type TwoFactorSetupData = {
    svg: string;
    url: string;
};

export type TwoFactorSecretKey = {
    secretKey: string;
};
