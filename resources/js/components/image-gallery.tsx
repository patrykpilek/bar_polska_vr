import { useState } from 'react';
import {
    Dialog,
    DialogContent,
    DialogTitle,
} from '@/components/ui/dialog';
import type { GameMedia } from '@/types';

export function ImageGallery({ images }: { images: GameMedia[] }) {
    const [active, setActive] = useState<GameMedia | null>(null);

    if (images.length === 0) {
        return null;
    }

    return (
        <>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                {images.map((image) => (
                    <button
                        key={image.id}
                        type="button"
                        onClick={() => setActive(image)}
                        className="group overflow-hidden rounded-lg border"
                    >
                        <img
                            src={image.thumb_url ?? image.url}
                            alt=""
                            loading="lazy"
                            className="aspect-video w-full object-cover transition-transform group-hover:scale-105"
                        />
                    </button>
                ))}
            </div>

            <Dialog
                open={!!active}
                onOpenChange={(open) => !open && setActive(null)}
            >
                <DialogContent className="max-w-3xl border-0 bg-transparent p-0 shadow-none">
                    <DialogTitle className="sr-only">Image preview</DialogTitle>
                    {active && (
                        <img
                            src={active.url}
                            alt=""
                            className="h-auto w-full rounded-lg"
                        />
                    )}
                </DialogContent>
            </Dialog>
        </>
    );
}
