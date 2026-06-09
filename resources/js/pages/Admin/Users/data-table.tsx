import { router } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';
import {
    flexRender,
    getCoreRowModel,
    getFilteredRowModel,
    useReactTable,
} from '@tanstack/react-table';
import { RotateCcw, Trash2, X } from 'lucide-react';
import { useState } from 'react';

import {
    bulkDestroy,
    bulkForceDestroy,
    bulkRestore,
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
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { DataTablePagination } from './data-table-pagination';

interface Props<TData, TValue> {
    columns: ColumnDef<TData, TValue>[];
    data: TData[];
    pagination: {
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
    };
    search?: string;
    sort?: string;
    direction?: string;
    trashed: boolean; // <-- dodane
    rowSelection: Record<string, boolean>;
    onRowSelectionChange: (selection: Record<string, boolean>) => void;
}

export function DataTable<TData extends { id: number }, TValue>({
    columns,
    data,
    pagination,
    search,
    trashed, // <-- dodane
    rowSelection,
    onRowSelectionChange,
}: Props<TData, TValue>) {
    const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);
    const [bulkRestoreOpen, setBulkRestoreOpen] = useState(false);
    const [bulkForceDeleteOpen, setBulkForceDeleteOpen] = useState(false);

    const table = useReactTable({
        data,
        columns,
        getCoreRowModel: getCoreRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        onRowSelectionChange: (updater) => {
            const next =
                typeof updater === 'function' ? updater(rowSelection) : updater;
            onRowSelectionChange(next);
        },
        state: { rowSelection },
        getRowId: (row) => String(row.id),
    });

    const selectedRows = table.getFilteredSelectedRowModel().rows;
    const selectedCount = selectedRows.length;
    const selectedIds = selectedRows.map(
        (row) => (row.original as { id: number }).id,
    );

    function handleBulkDelete() {
        router.delete(bulkDestroy(), {
            data: { ids: selectedIds },
            preserveScroll: true,
            onSuccess: () => {
                onRowSelectionChange({});
                setBulkDeleteOpen(false);
            },
        });
    }

    function handleBulkRestore() {
        router.post(
            // <-- poprawione
            bulkRestore(),
            { ids: selectedIds },
            {
                preserveScroll: true,
                onSuccess: () => {
                    onRowSelectionChange({});
                    setBulkRestoreOpen(false);
                },
            },
        );
    }

    function handleBulkForceDelete() {
        router.delete(bulkForceDestroy(), {
            data: { ids: selectedIds },
            preserveScroll: true,
            onSuccess: () => {
                onRowSelectionChange({});
                setBulkForceDeleteOpen(false);
            },
        });
    }

    return (
        <div className="space-y-4 px-4 lg:px-6">
            {/* Bulk action bar */}
            {selectedCount > 0 && (
                <div className="flex items-center gap-3 rounded-md border border-destructive/30 bg-destructive/5 px-4 py-2">
                    <span className="text-sm font-medium text-destructive">
                        {selectedCount} selected
                    </span>
                    {trashed ? (
                        <>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setBulkRestoreOpen(true)}
                            >
                                <RotateCcw className="mr-2 h-4 w-4" />
                                Restore Selected
                            </Button>
                            <Button
                                variant="destructive"
                                size="sm"
                                onClick={() => setBulkForceDeleteOpen(true)}
                            >
                                <X className="mr-2 h-4 w-4" />
                                Delete Permanently
                            </Button>
                        </>
                    ) : (
                        <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => setBulkDeleteOpen(true)}
                        >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Delete Selected
                        </Button>
                    )}
                </div>
            )}

            <div className="rounded-md border">
                <Table>
                    <TableHeader>
                        {table.getHeaderGroups().map((headerGroup) => (
                            <TableRow key={headerGroup.id}>
                                {headerGroup.headers.map((header) => (
                                    <TableHead key={header.id}>
                                        {flexRender(
                                            header.column.columnDef.header,
                                            header.getContext(),
                                        )}
                                    </TableHead>
                                ))}
                            </TableRow>
                        ))}
                    </TableHeader>
                    <TableBody>
                        {table.getRowModel().rows.length ? (
                            table.getRowModel().rows.map((row) => (
                                <TableRow
                                    key={row.id}
                                    data-state={
                                        row.getIsSelected() && 'selected'
                                    }
                                    className="data-[state=selected]:bg-muted/50"
                                >
                                    {row.getVisibleCells().map((cell) => (
                                        <TableCell key={cell.id}>
                                            {flexRender(
                                                cell.column.columnDef.cell,
                                                cell.getContext(),
                                            )}
                                        </TableCell>
                                    ))}
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell
                                    colSpan={columns.length}
                                    className="h-24 text-center text-muted-foreground"
                                >
                                    No users found.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>

            <DataTablePagination
                currentPage={pagination.current_page}
                lastPage={pagination.last_page}
                perPage={pagination.per_page}
                total={pagination.total}
                search={search}
                onRowSelectionChange={onRowSelectionChange}
            />

            {/* Bulk soft delete */}
            <AlertDialog open={bulkDeleteOpen} onOpenChange={setBulkDeleteOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>
                            Move {selectedCount} users to trash?
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            Selected users will be moved to trash. You can
                            restore them later.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleBulkDelete}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                            Move {selectedCount} to Trash
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            {/* Bulk restore */}
            <AlertDialog
                open={bulkRestoreOpen}
                onOpenChange={setBulkRestoreOpen}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>
                            Restore {selectedCount} users?
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            Selected users will be restored and regain access.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={handleBulkRestore}>
                            Restore {selectedCount} users
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            {/* Bulk force delete */}
            <AlertDialog
                open={bulkForceDeleteOpen}
                onOpenChange={setBulkForceDeleteOpen}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>
                            Permanently delete {selectedCount} users?
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            This action cannot be undone. All selected users
                            will be permanently removed from the database.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleBulkForceDelete}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                            Delete {selectedCount} permanently
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
