import { Link, router } from '@inertiajs/react';
import {
    Check,
    MoreHorizontal,
    Pencil,
    RotateCcw,
    Trash2,
    X,
} from 'lucide-react';
import {
    approve,
    reject,
} from '@/actions/App/Http/Controllers/Admin/AdminGameController';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { edit } from '@/routes/admin/games';
import type { Game } from '@/types';

interface Props {
    game: Game;
    trashed: boolean;
    onDelete: (game: Game) => void;
    onRestore: (game: Game) => void;
    onForceDelete: (game: Game) => void;
}

export function RowActions({
    game,
    trashed,
    onDelete,
    onRestore,
    onForceDelete,
}: Props) {
    const handleApprove = () => {
        router.post(approve(game.id), {}, { preserveScroll: true });
    };

    const handleReject = () => {
        router.post(reject(game.id), {}, { preserveScroll: true });
    };

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                    <MoreHorizontal className="h-4 w-4" />
                    <span className="sr-only">Open menu</span>
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                <DropdownMenuItem asChild>
                    <Link href={edit(game.id)}>
                        <Pencil className="mr-2 h-4 w-4" />
                        Edit
                    </Link>
                </DropdownMenuItem>

                {trashed ? (
                    <>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => onRestore(game)}>
                            <RotateCcw className="mr-2 h-4 w-4" />
                            Restore
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                            onClick={() => onForceDelete(game)}
                            className="text-red-500 focus:text-red-600"
                        >
                            <X className="mr-2 h-4 w-4" />
                            Delete Permanently
                        </DropdownMenuItem>
                    </>
                ) : (
                    <>
                        <DropdownMenuSeparator />
                        {game.status !== 'approved' && (
                            <DropdownMenuItem onClick={handleApprove}>
                                <Check className="mr-2 h-4 w-4" />
                                Approve
                            </DropdownMenuItem>
                        )}
                        {game.status !== 'rejected' && (
                            <DropdownMenuItem onClick={handleReject}>
                                <X className="mr-2 h-4 w-4" />
                                Reject
                            </DropdownMenuItem>
                        )}
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                            onClick={() => onDelete(game)}
                            className="text-red-500 focus:text-red-600"
                        >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Delete
                        </DropdownMenuItem>
                    </>
                )}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
