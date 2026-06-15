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
            <p className="text-sm text-muted-foreground">
                Brak członków. Bądź pierwszy!
            </p>
        );
    }

    const preview = members.slice(0, 8);
    const remaining = count - preview.length;

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <AvatarGroup>
                    {preview.map((member) => (
                        <Avatar key={member.id}>
                            <AvatarFallback>
                                {getInitials(member.name)}
                            </AvatarFallback>
                        </Avatar>
                    ))}
                    {remaining > 0 && (
                        <AvatarGroupCount>+{remaining}</AvatarGroupCount>
                    )}
                </AvatarGroup>
                <span className="text-sm text-muted-foreground">
                    {count} członków
                </span>
            </div>

            <ul className="grid gap-2 sm:grid-cols-2">
                {members.map((member) => (
                    <li
                        key={member.id}
                        className="flex items-center gap-3 rounded-lg border border-white/10 px-3 py-2"
                    >
                        <Avatar size="sm">
                            <AvatarFallback>
                                {getInitials(member.name)}
                            </AvatarFallback>
                        </Avatar>
                        <span className="text-sm text-foreground">
                            {member.name}
                        </span>
                    </li>
                ))}
            </ul>
        </div>
    );
}

function MembersSkeleton() {
    return (
        <div className="space-y-6">
            <Skeleton className="h-10 w-48" />
            <div className="grid gap-2 sm:grid-cols-2">
                {Array.from({ length: 4 }).map((_, index) => (
                    <Skeleton key={index} className="h-12 w-full rounded-lg" />
                ))}
            </div>
        </div>
    );
}
