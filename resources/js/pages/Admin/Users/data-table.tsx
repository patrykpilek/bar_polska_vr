import { router } from '@inertiajs/react';
import type { ColumnDef, VisibilityState } from '@tanstack/react-table';
import {
    flexRender,
    getCoreRowModel,
    getFilteredRowModel,
    useReactTable,
} from '@tanstack/react-table';
import {
    BadgeCheck,
    Download,
    LoaderCircle,
    RotateCcw,
    Settings2,
    Trash2,
    X,
} from 'lucide-react';
import { useState } from 'react';

import {
    bulkDestroy,
    bulkForceDestroy,
    bulkRestore,
    bulkVerify,
    index,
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
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { buildCsv, downloadCsv, formatDateStamp } from '@/lib/export-csv';
import { CreateUserDialog } from './create-user-dialog';
import { DataTablePagination } from './data-table-pagination';
import { showUndoDeleteToast } from './undo-delete-toast';

const columnLabels: Record<string, string> = {
    id: 'ID',
    name: 'Name',
    email: 'Email',
    role: 'Role',
    email_verified_at: 'Email Verified',
    created_at: 'Created',
    updated_at: 'Updated',
    two_factor_confirmed_at: '2FA',
    deleted_at: 'Deleted',
};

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
    createdFrom?: string;
    createdTo?: string;
    trashed: boolean;
    rowSelection: Record<string, boolean>;
    onRowSelectionChange: (selection: Record<string, boolean>) => void;
}

export function DataTable<
    TData extends { id: number; email_verified_at: string | null },
    TValue,
>({
    columns,
    data,
    pagination,
    search,
    createdFrom,
    createdTo,
    trashed,
    rowSelection,
    onRowSelectionChange,
}: Props<TData, TValue>) {
    const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);
    const [bulkDeleting, setBulkDeleting] = useState(false);
    const [bulkRestoreOpen, setBulkRestoreOpen] = useState(false);
    const [bulkForceDeleteOpen, setBulkForceDeleteOpen] = useState(false);
    const [verifying, setVerifying] = useState(false);
    const [columnVisibility, setColumnVisibility] = useState<VisibilityState>(
        {},
    );
    const [searchValue, setSearchValue] = useState(search ?? '');
    const [createdFromValue, setCreatedFromValue] = useState(createdFrom ?? '');
    const [createdToValue, setCreatedToValue] = useState(createdTo ?? '');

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
        onColumnVisibilityChange: setColumnVisibility,
        state: { rowSelection, columnVisibility },
        getRowId: (row) => String(row.id),
    });

    const selectedRows = table.getFilteredSelectedRowModel().rows;
    const selectedCount = selectedRows.length;
    const selectedIds = selectedRows.map(
        (row) => (row.original as { id: number }).id,
    );

    const hasUnverifiedSelected = selectedRows.some(
        (row) => row.original.email_verified_at === null,
    );

    const totalRowCount = table.getFilteredRowModel().rows.length;

    function handleExportCsv() {
        const rows =
            selectedCount > 0 ? selectedRows : table.getFilteredRowModel().rows;
        const exportColumns = table
            .getVisibleLeafColumns()
            .filter((col) => col.id !== 'select' && col.id !== 'actions');
        const headers = exportColumns.map(
            (col) => columnLabels[col.id] ?? col.id,
        );
        const body = rows.map((row) =>
            exportColumns.map((col) => row.getValue(col.id)),
        );

        downloadCsv(
            `users-${formatDateStamp(new Date())}.csv`,
            buildCsv(headers, body),
        );
    }

    const handleSearch = (val: string) => {
        setSearchValue(val);
        router.get(
            index(),
            {
                search: val,
                trashed,
                created_from: createdFromValue || undefined,
                created_to: createdToValue || undefined,
            },
            { preserveScroll: true, preserveState: true, replace: true },
        );
    };

    const handleDateFilterChange = (
        field: 'created_from' | 'created_to',
        val: string,
    ) => {
        const from = field === 'created_from' ? val : createdFromValue;
        const to = field === 'created_to' ? val : createdToValue;

        setCreatedFromValue(from);
        setCreatedToValue(to);

        router.get(
            index(),
            {
                search: searchValue,
                trashed,
                created_from: from || undefined,
                created_to: to || undefined,
            },
            { preserveScroll: true, preserveState: true, replace: true },
        );
    };

    const hasActiveFilters =
        searchValue !== '' || createdFromValue !== '' || createdToValue !== '';

    const handleResetFilters = () => {
        setSearchValue('');
        setCreatedFromValue('');
        setCreatedToValue('');
        router.get(
            index(),
            { trashed },
            { preserveScroll: true, preserveState: true, replace: true },
        );
    };

    const handleTabChange = (val: string) => {
        setSearchValue('');
        setCreatedFromValue('');
        setCreatedToValue('');
        router.get(
            index(),
            { trashed: val === 'trashed', search: '' },
            { preserveScroll: true, preserveState: true },
        );
    };

    function handleBulkVerify() {
        router.post(
            bulkVerify(),
            { ids: selectedIds },
            {
                preserveScroll: true,
                onStart: () => setVerifying(true),
                onFinish: () => setVerifying(false),
                onSuccess: () => onRowSelectionChange({}),
            },
        );
    }

    function handleBulkDelete() {
        const ids = selectedIds;

        router.delete(bulkDestroy(), {
            data: { ids },
            preserveScroll: true,
            onStart: () => setBulkDeleting(true),
            onFinish: () => setBulkDeleting(false),
            onSuccess: () => {
                onRowSelectionChange({});
                setBulkDeleteOpen(false);
                showUndoDeleteToast(ids);
            },
        });
    }

    function handleBulkRestore() {
        router.post(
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
            {/* Toolbar — tabs + search + columns */}
            <div className="space-y-4">
                <Tabs
                    defaultValue={trashed ? 'trashed' : 'active'}
                    onValueChange={handleTabChange}
                >
                    <TabsList>
                        <TabsTrigger value="active">Active</TabsTrigger>
                        <TabsTrigger value="trashed">Trashed</TabsTrigger>
                    </TabsList>
                </Tabs>

                <div className="flex flex-wrap items-center gap-2">
                    <Input
                        placeholder={
                            trashed
                                ? 'Search trashed users...'
                                : 'Search users...'
                        }
                        value={searchValue}
                        onChange={(e) => handleSearch(e.target.value)}
                        className="max-w-sm"
                    />

                    <div className="flex items-center gap-2">
                        <Label
                            htmlFor="created-from"
                            className="text-sm font-normal text-muted-foreground"
                        >
                            From
                        </Label>
                        <Input
                            id="created-from"
                            type="date"
                            value={createdFromValue}
                            max={createdToValue || undefined}
                            onChange={(e) =>
                                handleDateFilterChange(
                                    'created_from',
                                    e.target.value,
                                )
                            }
                            className="w-[150px]"
                        />
                    </div>

                    <div className="flex items-center gap-2">
                        <Label
                            htmlFor="created-to"
                            className="text-sm font-normal text-muted-foreground"
                        >
                            To
                        </Label>
                        <Input
                            id="created-to"
                            type="date"
                            value={createdToValue}
                            min={createdFromValue || undefined}
                            onChange={(e) =>
                                handleDateFilterChange(
                                    'created_to',
                                    e.target.value,
                                )
                            }
                            className="w-[150px]"
                        />
                    </div>

                    {hasActiveFilters && (
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={handleResetFilters}
                        >
                            <X className="mr-2 h-4 w-4" />
                            Reset
                        </Button>
                    )}

                    <div className="ml-auto">
                        <CreateUserDialog />
                    </div>

                    <Button
                        variant="outline"
                        size="sm"
                        onClick={handleExportCsv}
                        disabled={totalRowCount === 0}
                    >
                        <Download className="mr-2 h-4 w-4" />
                        Export CSV
                    </Button>

                    {/* Column visibility dropdown */}
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="outline" size="sm">
                                <Settings2 className="mr-2 h-4 w-4" />
                                Columns
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-40">
                            <DropdownMenuLabel>
                                Toggle columns
                            </DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            {table
                                .getAllColumns()
                                .filter(
                                    (col) =>
                                        col.getCanHide() &&
                                        col.id !== 'select' &&
                                        col.id !== 'actions',
                                )
                                .map((col) => (
                                    <DropdownMenuCheckboxItem
                                        key={col.id}
                                        className="capitalize"
                                        checked={col.getIsVisible()}
                                        onCheckedChange={(val) =>
                                            col.toggleVisibility(!!val)
                                        }
                                        onSelect={(e) => e.preventDefault()}
                                    >
                                        {columnLabels[col.id] ?? col.id}
                                    </DropdownMenuCheckboxItem>
                                ))}
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>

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
                        <>
                            {hasUnverifiedSelected && (
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={handleBulkVerify}
                                    disabled={verifying}
                                >
                                    {verifying ? (
                                        <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
                                    ) : (
                                        <BadgeCheck className="mr-2 h-4 w-4" />
                                    )}
                                    {verifying
                                        ? 'Verifying...'
                                        : 'Verify Selected'}
                                </Button>
                            )}
                            <Button
                                variant="destructive"
                                size="sm"
                                onClick={() => setBulkDeleteOpen(true)}
                            >
                                <Trash2 className="mr-2 h-4 w-4" />
                                Delete Selected
                            </Button>
                        </>
                    )}
                </div>
            )}

            {/* Table */}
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
                createdFrom={createdFrom}
                createdTo={createdTo}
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
                            disabled={bulkDeleting}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                            {bulkDeleting
                                ? 'Deleting...'
                                : `Move ${selectedCount} to Trash`}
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
