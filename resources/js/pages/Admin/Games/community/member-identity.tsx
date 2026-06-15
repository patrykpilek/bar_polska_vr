import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { useInitials } from '@/hooks/use-initials';
import type { GameMemberUser } from '@/types';

export function MemberIdentity({ user }: { user: GameMemberUser }) {
    const getInitials = useInitials();

    return (
        <div className="flex min-w-0 items-center gap-3">
            <Avatar size="sm">
                <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
            </Avatar>
            <div className="min-w-0">
                <p className="truncate text-sm font-medium text-foreground">
                    {user.name}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                    {user.email}
                </p>
            </div>
        </div>
    );
}
