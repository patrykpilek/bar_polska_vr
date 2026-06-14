export function YouTubeEmbed({
    videoId,
    title,
}: {
    videoId: string;
    title?: string;
}) {
    return (
        <div className="aspect-video w-full overflow-hidden rounded-lg border">
            <iframe
                className="h-full w-full"
                src={`https://www.youtube-nocookie.com/embed/${videoId}`}
                title={title ?? 'YouTube video player'}
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
            />
        </div>
    );
}
