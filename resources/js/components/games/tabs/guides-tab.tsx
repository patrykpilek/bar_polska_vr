import { Deferred } from '@inertiajs/react';
import { BookOpen } from 'lucide-react';
import { GuideCard } from '@/components/games/guide-card';
import { Skeleton } from '@/components/ui/skeleton';
import type { GameGuide } from '@/types';

export function GuidesTab({ guides }: { guides?: GameGuide[] }) {
    return (
        <Deferred data="guides" fallback={<GuidesSkeleton />}>
            <GuidesList guides={guides ?? []} />
        </Deferred>
    );
}

function GuidesList({ guides }: { guides: GameGuide[] }) {
    if (guides.length === 0) {
        return (
            <div className="flex flex-col items-center gap-2 rounded-2xl border border-gray-200 py-16 text-center dark:border-gray-700">
                <BookOpen className="size-8 text-gray-600 dark:text-gray-400" />
                <p className="text-sm text-gray-600 dark:text-gray-400">
                    Brak poradników.
                </p>
            </div>
        );
    }

    return (
        <div className="grid gap-4 sm:grid-cols-2">
            {guides.map((guide) => (
                <GuideCard key={guide.id} guide={guide} />
            ))}
        </div>
    );
}

function GuidesSkeleton() {
    return (
        <div className="grid gap-4 sm:grid-cols-2">
            {Array.from({ length: 2 }).map((_, index) => (
                <Skeleton key={index} className="h-32 w-full rounded-xl" />
            ))}
        </div>
    );
}
