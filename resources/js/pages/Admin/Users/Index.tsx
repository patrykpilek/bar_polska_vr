import { Head, router } from '@inertiajs/react';
import { useState } from 'react';
import { destroy } from '@/actions/App/Http/Controllers/Admin/AdminUserController';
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
import { SectionCards } from '@/pages/Admin/Users/section-cards';
import { index as usersIndex } from '@/routes/admin/users';
import type { BreadcrumbItem, PaginatedData, User } from '@/types';
import { getColumns } from './columns';
import { DataTable } from './data-table';
import { DataTableToolbar } from './data-table-toolbar';
import { UserFormDialog } from './user-form-dialog';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Users', href: usersIndex() }];

interface Props {
    users: PaginatedData<User>;
    filters: {
        search: string;
        sort: string;
        direction: string;
    };
}

export default function Index({ users, filters }: Props) {
    useFlash();
    const [editUser, setEditUser] = useState<User | null>(null);
    const [deleteUser, setDeleteUser] = useState<User | null>(null);
    const [rowSelection, setRowSelection] = useState<Record<string, boolean>>(
        {},
    );

    function handleSingleDelete() {
        if (!deleteUser) {
            return;
        }

        router.delete(destroy(deleteUser.id), {
            preserveScroll: true,
            onSuccess: () => {
                setDeleteUser(null);
                setRowSelection({}); // <-- reset checkboxów
            },
        });
    }

    const columns = getColumns({
        sort: filters.sort,
        direction: filters.direction,
        search: filters.search,
        perPage: users.per_page,
        onEdit: (user) => setEditUser(user),
        onDelete: (user) => setDeleteUser(user),
    });

    return (
        <AdminLayout breadcrumbs={breadcrumbs}>
            <Head title="Users" />
            <div className="flex flex-1 flex-col">
                <div className="@container/main flex flex-1 flex-col gap-2">
                    <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
                        <SectionCards />

                        <DataTableToolbar search={filters.search} />

                        <DataTable
                            columns={columns}
                            data={users.data}
                            pagination={users}
                            search={filters.search}
                            sort={filters.sort}
                            direction={filters.direction}
                            rowSelection={rowSelection} // <-- dodaj
                            onRowSelectionChange={setRowSelection} // <-- dodaj
                        />
                    </div>
                </div>
            </div>

            {/* Edit dialog */}
            <UserFormDialog
                user={editUser}
                open={!!editUser}
                onOpenChange={(open) => !open && setEditUser(null)}
            />

            {/* Single delete confirmation */}
            <AlertDialog
                open={!!deleteUser}
                onOpenChange={(open) => !open && setDeleteUser(null)}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Delete user?</AlertDialogTitle>
                        <AlertDialogDescription>
                            Are you sure you want to delete{' '}
                            <strong>{deleteUser?.name}</strong>? This action
                            cannot be undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleSingleDelete}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                            Delete
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </AdminLayout>
    );
}
