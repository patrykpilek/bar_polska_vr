import { home } from '@/routes';
import { index as gamesIndex } from '@/routes/games';

export type PublicNavItem = {
    name: string;
    href: string;
};

export const publicNavItems: PublicNavItem[] = [
    { name: 'Główna', href: home().url },
    { name: 'Gry', href: gamesIndex().url },
];
