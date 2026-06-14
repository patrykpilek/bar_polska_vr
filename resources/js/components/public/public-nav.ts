import { home, tournament } from '@/routes';
import { index as gamesIndex } from '@/routes/games';

export type PublicNavItem = {
    name: string;
    href: string;
};

export const publicNavItems: PublicNavItem[] = [
    { name: 'Główna', href: home().url },
    { name: 'Turnieje', href: tournament().url },
    { name: 'Spotkania', href: '#' },
    { name: 'Gry', href: gamesIndex().url },
    { name: 'Poradniki', href: '#' },
];
