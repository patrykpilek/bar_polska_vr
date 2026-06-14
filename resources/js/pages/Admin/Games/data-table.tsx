import { router } from '@inertiajs/react';
import type { ColumnDef, VisibilityState } from '@tanstack/react-table';
import {
    flexRender,
    getCoreRowModel,
    getFilteredRowModel,
    useReactTable,
} from '@tanstack/react-table';
import {
    Check,
    Download,
    RotateCcw,
    Settings2,
    Trash2,
    X,
} from 'lucide-react';
import { useState } from 'react';

import {
    bulkApprove,
    bulkDestroy,
    bulkForceDestroy,
    bulkReject,
    bulkRestore,
    index,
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
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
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
import { CreateGameDialog } from './create-game-dialog';
import { DataTablePagination } from './data-table-pagination';
import { showUndoDeleteToast } from './undo-delete-toast';

const columnLabels: Record<string, string> = {
    cover: 'Cover',
    name: 'Name',
    status: 'Status',
    interested_users_count: 'Interested',
    creator: 'Created By',
    created_at: 'Created',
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
    status?: string;
    createdFrom?: string;
    createdTo?: string;
    trashed: boolean;
    rowSelection: Record<string, boolean>;
    onRowSelectionChange: (selection: Record<string, boolean>) => void;
}

export function DataTable<
    TData extends { id: number; status: string },
    TValue,
>({
    columns,
    data,
    pagination,
    search,
    status,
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

    const hasNonApprovedSelected = selectedRows.some(
        (row) => row.original.status !== 'approved',
    );
    const hasNonRejectedSelected = selectedRows.some(
        (row) => row.original.status !== 'rejected',
    );

    const totalRowCount = table.getFilteredRowModel().rows.length;

    function handleExportCsv() {
        const rows =
            selectedCount > 0 ? selectedRows : table.getFilteredRowModel().rows;
        const exportColumns = table
            .getVisibleLeafColumns()
            .filter(
                (col) =>
                    col.id !== 'select' &&
                    col.id !== 'actions' &&
                    col.id !== 'cover',
            );
        const headers = exportColumns.map(
            (col) => columnLabels[col.id] ?? col.id,
        );
        const body = rows.map((row) =>
            exportColumns.map((col) => row.getValue(col.id)),
        );

        downloadCsv(
            `games-${formatDateStamp(new Date())}.csv`,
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
                status,
                created_from: createdFromValue || undefined,
                created_to: createdToValue || undefined,
            },
            { preserveScroll: true, preserveState: true, replace: true },
        );
    };

    const handleStatusChange = (val: string) => {
        router.get(
            index(),
            {
                search: searchValue || undefined,
                trashed,
                status: val === 'all' ? undefined : val,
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
                status,
                created_from: from || undefined,
                created_to: to || undefined,
            },
            { preserveScroll: true, preserveState: true, replace: true },
        );
    };

    const hasActiveFilters =
        searchValue !== '' ||
        createdFromValue !== '' ||
        createdToValue !== '' ||
        (status !== undefined && status !== '');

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
            { trashed: val === 'trashed', search: '', status },
            { preserveScroll: true, preserveState: true },
        );
    };

    function handleBulkApprove() {
        router.patch(
            bulkApprove(),
            { ids: selectedIds },
            {
                preserveScroll: true,
                onSuccess: () => onRowSelectionChange({}),
            },
        );
    }

    function handleBulkReject() {
        router.patch(
            bulkReject(),
            { ids: selectedIds },
            {
                preserveScroll: true,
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
            {/* Toolbar — tabs + search + status + columns */}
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
                                ? 'Search trashed games...'
                                : 'Search games...'
                        }
                        value={searchValue}
                        onChange={(e) => handleSearch(e.target.value)}
                        className="max-w-sm"
                    />

                    <Select
                        value={status && status !== '' ? status : 'all'}
                        onValueChange={handleStatusChange}
                    >
                        <SelectTrigger className="w-[150px]">
                            <SelectValue placeholder="All statuses" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All statuses</SelectItem>
                            <SelectItem value="pending">Pending</SelectItem>
                            <SelectItem value="approved">Approved</SelectItem>
                            <SelectItem value="rejected">Rejected</SelectItem>
                        </SelectContent>
                    </Select>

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
                        <CreateGameDialog />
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
                            {hasNonApprovedSelected && (
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={handleBulkApprove}
                                >
                                    <Check className="mr-2 h-4 w-4" />
                                    Approve Selected
                                </Button>
                            )}
                            {hasNonRejectedSelected && (
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={handleBulkReject}
                                >
                                    <X className="mr-2 h-4 w-4" />
                                    Reject Selected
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
                                    No games found.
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
                status={status}
                createdFrom={createdFrom}
                createdTo={createdTo}
                onRowSelectionChange={onRowSelectionChange}
            />

            {/* Bulk soft delete */}
            <AlertDialog open={bulkDeleteOpen} onOpenChange={setBulkDeleteOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>
                            Move {selectedCount} games to trash?
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            Selected games will be moved to trash. You can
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
                            Restore {selectedCount} games?
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            Selected games will be restored and visible again.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={handleBulkRestore}>
                            Restore {selectedCount} games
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
                            Permanently delete {selectedCount} games?
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            This action cannot be undone. All selected games and
                            their media will be permanently removed.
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
