import { Markdown } from '@/components/markdown';
import type { Game } from '@/types';

export function DescriptionTab({ game }: { game: Game }) {
    if (!game.full_description) {
        return (
            <p className="text-sm text-gray-600 dark:text-gray-400">
                Brak opisu dla tej gry.
            </p>
        );
    }

    return (
        <div className="max-w-3xl">
            <Markdown
                content={game.full_description}
                className="text-gray-900 dark:text-white"
            />
        </div>
    );
}
