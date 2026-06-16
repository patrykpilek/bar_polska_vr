import { ImageGallery } from '@/components/image-gallery';
import type { GameMedia } from '@/types';

export function GalleryTab({ gallery }: { gallery: GameMedia[] }) {
    if (gallery.length === 0) {
        return (
            <p className="text-sm text-gray-600 dark:text-gray-400">
                Brak zdjęć dla tej gry.
            </p>
        );
    }

    return <ImageGallery images={gallery} />;
}
