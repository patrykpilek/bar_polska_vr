import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { useInitials } from '@/hooks/use-initials';
import type { GameCardCreator } from '@/types/games';

export function GameCreatorByline({ creator }: { creator: GameCardCreator }) {
    const getInitials = useInitials();

    return (
        <div className="flex items-center gap-x-4">
            <Avatar size="lg">
                <AvatarFallback>{getInitials(creator.name)}</AvatarFallback>
            </Avatar>
            <div className="text-sm/6">
                <p className="font-semibold text-gray-900 dark:text-white">
                    {creator.name}
                </p>
                <p className="text-gray-600 dark:text-gray-400">
                    {creator.role}
                </p>
            </div>
        </div>
    );
}
