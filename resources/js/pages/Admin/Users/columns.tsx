import type { ColumnDef } from '@tanstack/react-table';
import { Checkbox } from '@/components/ui/checkbox';
import { RowActions } from '@/pages/Admin/Users/row-actions';
import { SortableHeader } from '@/pages/Admin/Users/sortable-header';
import type { User } from '@/types';

export function getColumns({
    sort,
    direction,
    search,
    perPage,
    trashed,
    onEdit,
    onDelete,
    onRestore,
    onForceDelete,
}: {
    sort?: string;
    direction?: string;
    search?: string;
    perPage?: number;
    trashed: boolean;
    onEdit: (user: User) => void;
    onDelete: (user: User) => void;
    onRestore: (user: User) => void;
    onForceDelete: (user: User) => void;
}): ColumnDef<User>[] {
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
            accessorKey: 'id',
            header: () => (
                <SortableHeader
                    title="ID"
                    column="id"
                    currentSort={sort}
                    currentDirection={direction}
                    search={search}
                    perPage={perPage}
                />
            ),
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
                />
            ),
        },
        {
            accessorKey: 'email',
            header: () => (
                <SortableHeader
                    title="Email"
                    column="email"
                    currentSort={sort}
                    currentDirection={direction}
                    search={search}
                    perPage={perPage}
                />
            ),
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
                />
            ),
        },
        ...(trashed
            ? [
                  {
                      accessorKey: 'deleted_at',
                      header: () => (
                          <span className="text-muted-foreground">Deleted</span>
                      ),
                  } as ColumnDef<User>,
              ]
            : []),
        {
            id: 'actions',
            header: () => null,
            cell: ({ row }) => (
                <RowActions
                    user={row.original}
                    trashed={trashed}
                    onEdit={onEdit}
                    onDelete={onDelete}
                    onRestore={onRestore}
                    onForceDelete={onForceDelete}
                />
            ),
        },
    ];
}
