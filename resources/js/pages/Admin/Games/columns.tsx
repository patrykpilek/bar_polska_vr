import type { ColumnDef } from '@tanstack/react-table';
import { ImageOff } from 'lucide-react';
import { GameStatusBadge } from '@/components/game-status-badge';
import { RelativeDate } from '@/components/relative-date';
import { Checkbox } from '@/components/ui/checkbox';
import { EditableCell } from '@/pages/Admin/Games/editable-cell';
import type { EditingCell } from '@/pages/Admin/Games/editable-cell';
import { RowActions } from '@/pages/Admin/Games/row-actions';
import { SortableHeader } from '@/pages/Admin/Games/sortable-header';
import type { Game } from '@/types';

export function getColumns({
    sort,
    direction,
    search,
    perPage,
    status,
    createdFrom,
    createdTo,
    trashed,
    editingCell,
    onEditingCellChange,
    onDelete,
    onRestore,
    onForceDelete,
}: {
    sort?: string;
    direction?: string;
    search?: string;
    perPage?: number;
    status?: string;
    createdFrom?: string;
    createdTo?: string;
    trashed: boolean;
    editingCell: EditingCell | null;
    onEditingCellChange: (cell: EditingCell | null) => void;
    onDelete: (game: Game) => void;
    onRestore: (game: Game) => void;
    onForceDelete: (game: Game) => void;
}): ColumnDef<Game>[] {
    return [
        {
            id: 'select',
            header: ({ table }) => (
                <Checkbox
                    checked={
                        table.getIsAllPageRowsSelected() ||
                        (table.getIsSomePageRowsSelected() && 'indeterminate')
                    }
                    onCheckedChange={(value) =>
                        table.toggleAllPageRowsSelected(!!value)
                    }
                    aria-label="Select all"
                />
            ),
            cell: ({ row }) => (
                <Checkbox
                    checked={row.getIsSelected()}
                    onCheckedChange={(value) => row.toggleSelected(!!value)}
                    aria-label="Select row"
                />
            ),
            enableSorting: false,
            enableHiding: false,
        },
        {
            id: 'cover',
            header: () => <span>Cover</span>,
            enableSorting: false,
            cell: ({ row }) => {
                const url =
                    row.original.cover_thumb_url ?? row.original.cover_url;

                return url ? (
                    <img
                        src={url}
                        alt=""
                        className="h-10 w-16 rounded border object-cover"
                    />
                ) : (
                    <div className="flex h-10 w-16 items-center justify-center rounded border bg-muted text-muted-foreground">
                        <ImageOff className="h-4 w-4" />
                    </div>
                );
            },
        },
        {
            accessorKey: 'name',
            header: () => (
                <SortableHeader
                    title="Name"
                    column="name"
                    currentSort={sort}
                    currentDirection={direction}
                    search={search}
                    perPage={perPage}
                    status={status}
                    createdFrom={createdFrom}
                    createdTo={createdTo}
                />
            ),
            cell: ({ row }) => {
                const display = (
                    <span className="font-medium">{row.original.name}</span>
                );

                if (trashed) {
                    return display;
                }

                return (
                    <EditableCell
                        game={row.original}
                        field="name"
                        isEditing={
                            editingCell?.gameId === row.original.id &&
                            editingCell?.field === 'name'
                        }
                        onStartEdit={() =>
                            onEditingCellChange({
                                gameId: row.original.id,
                                field: 'name',
                            })
                        }
                        onStopEdit={() => onEditingCellChange(null)}
                    >
                        {display}
                    </EditableCell>
                );
            },
        },
        {
            accessorKey: 'status',
            header: () => (
                <SortableHeader
                    title="Status"
                    column="status"
                    currentSort={sort}
                    currentDirection={direction}
                    search={search}
                    perPage={perPage}
                    status={status}
                    createdFrom={createdFrom}
                    createdTo={createdTo}
                />
            ),
            cell: ({ row }) => <GameStatusBadge status={row.original.status} />,
        },
        {
            accessorKey: 'interested_users_count',
            header: () => (
                <SortableHeader
                    title="Interested"
                    column="interested_users_count"
                    currentSort={sort}
                    currentDirection={direction}
                    search={search}
                    perPage={perPage}
                    status={status}
                    createdFrom={createdFrom}
                    createdTo={createdTo}
                />
            ),
            cell: ({ row }) => (
                <span className="tabular-nums">
                    {row.original.interested_users_count ?? 0}
                </span>
            ),
        },
        {
            id: 'creator',
            accessorFn: (row) => row.creator?.name ?? '',
            header: () => <span>Created By</span>,
            enableSorting: false,
            cell: ({ row }) => row.original.creator?.name ?? '—',
        },
        {
            accessorKey: 'created_at',
            header: () => (
                <SortableHeader
                    title="Created"
                    column="created_at"
                    currentSort={sort}
                    currentDirection={direction}
                    search={search}
                    perPage={perPage}
                    status={status}
                    createdFrom={createdFrom}
                    createdTo={createdTo}
                />
            ),
            cell: ({ row }) => <RelativeDate value={row.original.created_at} />,
        },
        ...(trashed
            ? [
                  {
                      accessorKey: 'deleted_at',
                      header: () => (
                          <span className="text-muted-foreground">Deleted</span>
                      ),
                      cell: ({ row }) => {
                          const date = row.original.deleted_at;

                          return date
                              ? new Date(date).toLocaleDateString('en-GB')
                              : '—';
                      },
                  } as ColumnDef<Game>,
              ]
            : []),
        {
            id: 'actions',
            header: () => null,
            cell: ({ row }) => (
                <RowActions
                    game={row.original}
                    trashed={trashed}
                    onDelete={onDelete}
                    onRestore={onRestore}
                    onForceDelete={onForceDelete}
                />
            ),
        },
    ];
}
