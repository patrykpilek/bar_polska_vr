import { Deferred } from '@inertiajs/react';
import {
    Avatar,
    AvatarFallback,
    AvatarGroup,
    AvatarGroupCount,
} from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { useInitials } from '@/hooks/use-initials';
import type { GameMember } from '@/types';

export function MembersTab({
    members,
    count,
}: {
    members?: GameMember[];
    count: number;
}) {
    return (
        <Deferred data="members" fallback={<MembersSkeleton />}>
            <MembersList members={members ?? []} count={count} />
        </Deferred>
    );
}

function MembersList({
    members,
    count,
}: {
    members: GameMember[];
    count: number;
}) {
    const getInitials = useInitials();

    if (members.length === 0) {
        return (
            <p className="text-sm text-gray-600 dark:text-gray-400">
                Brak członków. Bądź pierwszy!
            </p>
        );
    }

    const preview = members.slice(0, 5);
    const remaining = count - preview.length;

    return (
        <div className="space-y-8">
            <div className="flex items-center gap-4">
                <AvatarGroup className="*:data-[slot=avatar]:ring-white dark:*:data-[slot=avatar]:ring-gray-900">
                    {preview.map((member) => (
                        <Avatar key={member.id} size="lg">
                            <AvatarFallback>
                                {getInitials(member.name)}
                            </AvatarFallback>
                        </Avatar>
                    ))}
                    {remaining > 0 && (
                        <AvatarGroupCount className="ring-white dark:ring-gray-900">
                            +{remaining}
                        </AvatarGroupCount>
                    )}
                </AvatarGroup>
                <span className="text-sm text-gray-600 dark:text-gray-400">
                    {count} członków
                </span>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {members.map((member) => (
                    <div
                        key={member.id}
                        className="flex items-center gap-3 rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 transition-colors hover:border-gray-300 dark:border-gray-700 dark:bg-white/5 dark:hover:border-gray-600"
                    >
                        <Avatar size="lg" className="shrink-0">
                            <AvatarFallback>
                                {getInitials(member.name)}
                            </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium text-gray-900 dark:text-white">
                                {member.name}
                            </p>
                            <p className="truncate text-sm text-gray-600 dark:text-gray-400">
                                {member.is_moderator ? 'Moderator' : 'Członek'}
                            </p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

function MembersSkeleton() {
    return (
        <div className="space-y-8">
            <Skeleton className="h-10 w-48" />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {Array.from({ length: 4 }).map((_, index) => (
                    <Skeleton key={index} className="h-16 w-full rounded-lg" />
                ))}
            </div>
        </div>
    );
}
