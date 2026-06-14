import { Head, router } from '@inertiajs/react';
import { useState } from 'react';
import {
    destroy,
    forceDestroy,
    restore,
} from '@/actions/App/Http/Controllers/Admin/AdminGameController';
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
import { useFlash } from '@/hooks/use-flash';
import AdminLayout from '@/layouts/admin-layout';
import type { EditingCell } from '@/pages/Admin/Games/editable-cell';
import { dashboard as dashboardIndex } from '@/routes/admin';
import { index as gamesIndex } from '@/routes/admin/games';
import type { BreadcrumbItem, Game, PaginatedData } from '@/types';
import { getColumns } from './columns';
import { DataTable } from './data-table';
import { showUndoDeleteToast } from './undo-delete-toast';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: dashboardIndex() },
    { title: 'Games', href: gamesIndex() },
];

interface Props {
    games: PaginatedData<Game>;
    filters: {
        search: string;
        sort: string;
        direction: string;
        trashed: boolean;
        status: string | null;
        created_from: string | null;
        created_to: string | null;
    };
}

export default function Index({ games, filters }: Props) {
    const [deleteGame, setDeleteGame] = useState<Game | null>(null);
    const [deleting, setDeleting] = useState(false);
    const [restoreGame, setRestoreGame] = useState<Game | null>(null);
    const [forceDeleteGame, setForceDeleteGame] = useState<Game | null>(null);
    const [rowSelection, setRowSelection] = useState<Record<string, boolean>>(
        {},
    );
    const [editingCell, setEditingCell] = useState<EditingCell | null>(null);

    useFlash();

    function handleSingleDelete() {
        if (!deleteGame) {
            return;
        }

        const ids = [deleteGame.id];

        router.delete(destroy(deleteGame.id), {
            preserveScroll: true,
            onStart: () => setDeleting(true),
            onFinish: () => setDeleting(false),
            onSuccess: (page) => {
                setDeleteGame(null);
                setRowSelection({});

                const flash = page.props.flash as
                    | { error?: string }
                    | undefined;

                if (!flash?.error) {
                    showUndoDeleteToast(ids);
                }
            },
        });
    }

    function handleRestore() {
        if (!restoreGame) {
            return;
        }

        router.post(
            restore(restoreGame.id),
            {},
            {
                preserveScroll: true,
                onSuccess: () => setRestoreGame(null),
            },
        );
    }

    function handleForceDelete() {
        if (!forceDeleteGame) {
            return;
        }

        router.delete(forceDestroy(forceDeleteGame.id), {
            preserveScroll: true,
            onSuccess: () => {
                setForceDeleteGame(null);
                setRowSelection({});
            },
        });
    }

    const columns = getColumns({
        sort: filters.sort,
        direction: filters.direction,
        search: filters.search,
        perPage: games.per_page,
        status: filters.status ?? undefined,
        createdFrom: filters.created_from ?? undefined,
        createdTo: filters.created_to ?? undefined,
        trashed: filters.trashed,
        editingCell,
        onEditingCellChange: setEditingCell,
        onDelete: setDeleteGame,
        onRestore: setRestoreGame,
        onForceDelete: setForceDeleteGame,
    });

    return (
        <AdminLayout breadcrumbs={breadcrumbs}>
            <Head title="Games" />
            <div className="flex flex-1 flex-col">
                <div className="@container/main flex flex-1 flex-col gap-2">
                    <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
                        <DataTable
                            columns={columns}
                            data={games.data}
                            pagination={games}
                            search={filters.search}
                            sort={filters.sort}
                            direction={filters.direction}
                            status={filters.status ?? undefined}
                            createdFrom={filters.created_from ?? undefined}
                            createdTo={filters.created_to ?? undefined}
                            trashed={filters.trashed}
                            rowSelection={rowSelection}
                            onRowSelectionChange={setRowSelection}
                        />
                    </div>
                </div>
            </div>

            {/* Single delete */}
            <AlertDialog
                open={!!deleteGame}
                onOpenChange={(open) => !open && setDeleteGame(null)}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Move to trash?</AlertDialogTitle>
                        <AlertDialogDescription>
                            <strong>{deleteGame?.name}</strong> will be moved to
                            trash. You can restore it later.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleSingleDelete}
                            disabled={deleting}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                            {deleting ? 'Deleting...' : 'Move to Trash'}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            {/* Restore */}
            <AlertDialog
                open={!!restoreGame}
                onOpenChange={(open) => !open && setRestoreGame(null)}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Restore game?</AlertDialogTitle>
                        <AlertDialogDescription>
                            <strong>{restoreGame?.name}</strong> will be
                            restored.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={handleRestore}>
                            Restore
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            {/* Force delete */}
            <AlertDialog
                open={!!forceDeleteGame}
                onOpenChange={(open) => !open && setForceDeleteGame(null)}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Permanently delete?</AlertDialogTitle>
                        <AlertDialogDescription>
                            <strong>{forceDeleteGame?.name}</strong> and its
                            media will be permanently deleted. This action
                            cannot be undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleForceDelete}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                            Delete Permanently
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </AdminLayout>
    );
}
