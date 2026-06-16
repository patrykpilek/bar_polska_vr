import { Skeleton } from '@/components/ui/skeleton';

export function EventsSkeleton({ count = 3 }: { count?: number }) {
    return (
        <div className="flex flex-col gap-4">
            {Array.from({ length: count }).map((_, index) => (
                <div
                    key={index}
                    className="flex flex-col gap-3 rounded-xl border p-6"
                >
                    <div className="flex items-center justify-between">
                        <Skeleton className="h-5 w-1/2" />
                        <Skeleton className="h-5 w-20" />
                    </div>
                    <Skeleton className="h-4 w-2/3" />
                    <Skeleton className="h-4 w-1/3" />
                    <Skeleton className="mt-1 h-8 w-40" />
                </div>
            ))}
        </div>
    );
}
