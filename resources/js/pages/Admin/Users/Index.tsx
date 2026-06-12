import { Head, router } from '@inertiajs/react';
import { useState } from 'react';
import {
    destroy,
    restore,
    forceDestroy,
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
import { useFlash } from '@/hooks/use-flash';
import AdminLayout from '@/layouts/admin-layout';
import type { EditingCell } from '@/pages/Admin/Users/editable-cell';
import { SectionCards } from '@/pages/Admin/Users/section-cards';
import { dashboard as dashboardIndex } from '@/routes/admin';
import { index as usersIndex } from '@/routes/admin/users';
import type { BreadcrumbItem, PaginatedData, User } from '@/types';
import { getColumns } from './columns';
import { DataTable } from './data-table';
import { showUndoDeleteToast } from './undo-delete-toast';
import { UserFormDialog } from './user-form-dialog';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: dashboardIndex() },
    { title: 'Users', href: usersIndex() },
];

interface Props {
    users: PaginatedData<User>;
    filters: {
        search: string;
        sort: string;
        direction: string;
        trashed: boolean;
        created_from: string | null;
        created_to: string | null;
    };
}

export default function Index({ users, filters }: Props) {
    const [editUser, setEditUser] = useState<User | null>(null);
    const [deleteUser, setDeleteUser] = useState<User | null>(null);
    const [deleting, setDeleting] = useState(false);
    const [restoreUser, setRestoreUser] = useState<User | null>(null);
    const [forceDeleteUser, setForceDeleteUser] = useState<User | null>(null);
    const [rowSelection, setRowSelection] = useState<Record<string, boolean>>(
        {},
    );
    const [editingCell, setEditingCell] = useState<EditingCell | null>(null);

    useFlash();

    function handleSingleDelete() {
        if (!deleteUser) {
            return;
        }

        const ids = [deleteUser.id];

        router.delete(destroy(deleteUser.id), {
            preserveScroll: true,
            onStart: () => setDeleting(true),
            onFinish: () => setDeleting(false),
            onSuccess: (page) => {
                setDeleteUser(null);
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
        if (!restoreUser) {
            return;
        }

        router.post(
            restore(restoreUser.id),
            {},
            {
                preserveScroll: true,
                onSuccess: () => setRestoreUser(null),
            },
        );
    }

    function handleForceDelete() {
        if (!forceDeleteUser) {
            return;
        }

        router.delete(forceDestroy(forceDeleteUser.id), {
            preserveScroll: true,
            onSuccess: () => {
                setForceDeleteUser(null);
                setRowSelection({});
            },
        });
    }

    const columns = getColumns({
        sort: filters.sort,
        direction: filters.direction,
        search: filters.search,
        perPage: users.per_page,
        createdFrom: filters.created_from ?? undefined,
        createdTo: filters.created_to ?? undefined,
        trashed: filters.trashed,
        editingCell,
        onEditingCellChange: setEditingCell,
        onEdit: setEditUser,
        onDelete: setDeleteUser,
        onRestore: setRestoreUser,
        onForceDelete: setForceDeleteUser,
    });

    return (
        <AdminLayout breadcrumbs={breadcrumbs}>
            <Head title="Users" />
            <div className="flex flex-1 flex-col">
                <div className="@container/main flex flex-1 flex-col gap-2">
                    <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
                        <SectionCards />

                        <DataTable
                            columns={columns}
                            data={users.data}
                            pagination={users}
                            search={filters.search}
                            sort={filters.sort}
                            direction={filters.direction}
                            createdFrom={filters.created_from ?? undefined}
                            createdTo={filters.created_to ?? undefined}
                            trashed={filters.trashed}
                            rowSelection={rowSelection}
                            onRowSelectionChange={setRowSelection}
                        />
                    </div>
                </div>
            </div>

            <UserFormDialog
                user={editUser}
                open={!!editUser}
                onOpenChange={(open) => !open && setEditUser(null)}
            />

            {/* Single delete */}
            <AlertDialog
                open={!!deleteUser}
                onOpenChange={(open) => !open && setDeleteUser(null)}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Move to trash?</AlertDialogTitle>
                        <AlertDialogDescription>
                            <strong>{deleteUser?.name}</strong> will be moved to
                            trash. You can restore them later.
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
                open={!!restoreUser}
                onOpenChange={(open) => !open && setRestoreUser(null)}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Restore user?</AlertDialogTitle>
                        <AlertDialogDescription>
                            <strong>{restoreUser?.name}</strong> will be
                            restored and regain access.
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
                open={!!forceDeleteUser}
                onOpenChange={(open) => !open && setForceDeleteUser(null)}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Permanently delete?</AlertDialogTitle>
                        <AlertDialogDescription>
                            <strong>{forceDeleteUser?.name}</strong> will be
                            permanently deleted. This action cannot be undone.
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
