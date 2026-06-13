import { router } from '@inertiajs/react';
import { useState } from 'react';
import {
    destroy,
    restore,
} from '@/actions/App/Http/Controllers/Admin/AdminUserController';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from '@/components/ui/tooltip';
import type { User } from '@/types';

interface Props {
    user: User;
    isSelf: boolean;
    isTrashed: boolean;
}

export function DangerZone({ user, isSelf, isTrashed }: Props) {
    const [confirmAction, setConfirmAction] = useState(false);
    const [processing, setProcessing] = useState(false);

    function handleDelete() {
        router.delete(destroy(user.id), {
            preserveScroll: true,
            onStart: () => setProcessing(true),
            onFinish: () => setProcessing(false),
            onSuccess: () => setConfirmAction(false),
        });
    }

    function handleRestore() {
        router.post(
            restore(user.id),
            {},
            {
                preserveScroll: true,
                onStart: () => setProcessing(true),
                onFinish: () => setProcessing(false),
                onSuccess: () => setConfirmAction(false),
            },
        );
    }

    const deleteButton = (
        <Button
            variant="destructive"
            disabled={isSelf || processing}
            onClick={() => setConfirmAction(true)}
        >
            Move to Trash
        </Button>
    );

    return (
        <div className="space-y-4 rounded-lg border border-red-100 bg-red-50 p-4 dark:border-red-200/10 dark:bg-red-700/10">
            <div className="relative space-y-0.5 text-red-600 dark:text-red-100">
                <p className="font-medium">Danger Zone</p>
                <p className="text-sm">
                    {isTrashed
                        ? 'This user is in the trash. Restore them to regain access.'
                        : 'Move this user to the trash. They can be restored later.'}
                </p>
            </div>

            {isTrashed ? (
                <Button onClick={() => setConfirmAction(true)}>
                    Restore User
                </Button>
            ) : isSelf ? (
                <Tooltip>
                    <TooltipTrigger asChild>
                        <span tabIndex={0}>{deleteButton}</span>
                    </TooltipTrigger>
                    <TooltipContent>
                        You cannot delete your own account.
                    </TooltipContent>
                </Tooltip>
            ) : (
                deleteButton
            )}

            <AlertDialog open={confirmAction} onOpenChange={setConfirmAction}>
                <AlertDialogContent>
                    {isTrashed ? (
                        <>
                            <AlertDialogHeader>
                                <AlertDialogTitle>
                                    Restore user?
                                </AlertDialogTitle>
                                <AlertDialogDescription>
                                    <strong>{user.name}</strong> will be
                                    restored and regain access.
                                </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                    onClick={handleRestore}
                                    disabled={processing}
                                >
                                    Restore
                                </AlertDialogAction>
                            </AlertDialogFooter>
                        </>
                    ) : (
                        <>
                            <AlertDialogHeader>
                                <AlertDialogTitle>
                                    Move to trash?
                                </AlertDialogTitle>
                                <AlertDialogDescription>
                                    <strong>{user.name}</strong> will be moved
                                    to trash. You can restore them later.
                                </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                    onClick={handleDelete}
                                    disabled={processing}
                                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                >
                                    {processing
                                        ? 'Deleting...'
                                        : 'Move to Trash'}
                                </AlertDialogAction>
                            </AlertDialogFooter>
                        </>
                    )}
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
