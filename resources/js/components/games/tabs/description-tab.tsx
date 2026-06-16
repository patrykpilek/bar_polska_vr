import { Markdown } from '@/components/markdown';
import type { Game } from '@/types';

export function DescriptionTab({ game }: { game: Game }) {
    if (!game.full_description) {
        return (
            <p className="text-sm text-muted-foreground">
                Brak opisu dla tej gry.
            </p>
        );
    }

    return (
        <div className="max-w-3xl">
            <Markdown
                content={game.full_description}
                className="text-foreground"
            />
        </div>
    );
}
