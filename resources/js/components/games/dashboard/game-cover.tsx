import { ImageOff } from 'lucide-react';

export function GameCover({ url, alt }: { url: string | null; alt: string }) {
    return (
        <div className="relative aspect-video w-full overflow-hidden bg-muted">
            {url ? (
                <img
                    src={url}
                    alt={alt}
                    loading="lazy"
                    className="absolute inset-0 size-full object-cover"
                />
            ) : (
                <div className="absolute inset-0 flex items-center justify-center text-muted-foreground">
                    <ImageOff className="size-8" />
                </div>
            )}
        </div>
    );
}
