import { YouTubeEmbed } from '@/components/youtube-embed';
import type { Game } from '@/types';

export function VideosTab({ game }: { game: Game }) {
    if (game.video_ids.length === 0) {
        return (
            <p className="text-sm text-gray-600 dark:text-gray-400">
                Brak filmów dla tej gry.
            </p>
        );
    }

    return (
        <div className="grid gap-4 md:grid-cols-2">
            {game.video_ids.map((videoId) => (
                <YouTubeEmbed
                    key={videoId}
                    videoId={videoId}
                    title={game.name}
                />
            ))}
        </div>
    );
}
