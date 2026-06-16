import { useState } from 'react';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import type { GameMedia } from '@/types';

export function ImageGallery({ images }: { images: GameMedia[] }) {
    const [active, setActive] = useState<GameMedia | null>(null);

    if (images.length === 0) {
        return null;
    }

    return (
        <>
            <ul
                role="list"
                className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6"
            >
                {images.map((image) => (
                    <li key={image.id}>
                        <button
                            type="button"
                            onClick={() => setActive(image)}
                            className="group block w-full overflow-hidden rounded-lg bg-gray-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
                        >
                            <img
                                src={image.thumb_url ?? image.url}
                                alt=""
                                loading="lazy"
                                className="aspect-10/7 w-full rounded-lg object-cover outline -outline-offset-1 outline-white/10 transition-opacity group-hover:opacity-75"
                            />
                        </button>
                    </li>
                ))}
            </ul>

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
