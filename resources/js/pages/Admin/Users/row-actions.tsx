import { MoreHorizontal, Pencil, Trash2, RotateCcw, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import type { User } from '@/types';

interface Props {
    user: User;
    trashed: boolean;
    onEdit: (user: User) => void;
    onDelete: (user: User) => void;
    onRestore: (user: User) => void;
    onForceDelete: (user: User) => void;
}

export function RowActions({
    user,
    trashed,
    onEdit,
    onDelete,
    onRestore,
    onForceDelete,
}: Props) {
    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                    <MoreHorizontal className="h-4 w-4" />
                    <span className="sr-only">Open menu</span>
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                {trashed ? (
                    <>
                        <DropdownMenuItem onClick={() => onRestore(user)}>
                            <RotateCcw className="mr-2 h-4 w-4" />
                            Restore
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                            onClick={() => onForceDelete(user)}
                            className="text-red-500 focus:text-red-600"
                        >
                            <X className="mr-2 h-4 w-4" />
                            Delete Permanently
                        </DropdownMenuItem>
                    </>
                ) : (
                    <>
                        <DropdownMenuItem onClick={() => onEdit(user)}>
                            <Pencil className="mr-2 h-4 w-4" />
                            Edit
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                            onClick={() => onDelete(user)}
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
