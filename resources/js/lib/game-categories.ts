import type { GameCategory } from '@/types/games';

export const GAME_CATEGORY_LABELS: Record<GameCategory, string> = {
    action: 'Akcja',
    adventure: 'Przygodowa',
    shooter: 'Strzelanka',
    rhythm: 'Rytmiczna',
    puzzle: 'Logiczna',
    sports: 'Sportowa',
    simulation: 'Symulacja',
    fitness: 'Fitness',
    horror: 'Horror',
    social: 'Towarzyska',
    other: 'Inna',
};

export const GAME_CATEGORIES: { value: GameCategory; label: string }[] =
    Object.entries(GAME_CATEGORY_LABELS).map(([value, label]) => ({
        value: value as GameCategory,
        label,
    }));
