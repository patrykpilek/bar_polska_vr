import type { ColumnDef } from '@tanstack/react-table';
import { BadgeCheck, ShieldOff } from 'lucide-react';
import { RelativeDate } from '@/components/relative-date';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { EditableCell } from '@/pages/Admin/Users/editable-cell';
import type { EditingCell } from '@/pages/Admin/Users/editable-cell';
import { RowActions } from '@/pages/Admin/Users/row-actions';
import { SortableHeader } from '@/pages/Admin/Users/sortable-header';
import type { User } from '@/types';

export function getInitials(name: string): string {
    return name
        .split(' ')
        .map((part) => part.charAt(0))
        .join('')
        .toUpperCase()
        .slice(0, 2);
}

export function getAvatarColor(name: string): string {
    const colors = [
        'bg-red-500',
        'bg-orange-500',
        'bg-amber-500',
        'bg-green-500',
        'bg-teal-500',
        'bg-blue-500',
        'bg-indigo-500',
        'bg-purple-500',
        'bg-pink-500',
    ];
    const index = name
        .split('')
        .reduce((acc, char) => acc + char.charCodeAt(0), 0);

    return colors[index % colors.length];
}

export function getColumns({
    sort,
    direction,
    search,
    perPage,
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
    createdFrom?: string;
    createdTo?: string;
    trashed: boolean;
    editingCell: EditingCell | null;
    onEditingCellChange: (cell: EditingCell | null) => void;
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
                    createdFrom={createdFrom}
                    createdTo={createdTo}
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
                    createdFrom={createdFrom}
                    createdTo={createdTo}
                />
            ),
            cell: ({ row }) => {
                const display = (
                    <div className="flex items-center gap-3">
                        <Avatar className="h-8 w-8">
                            <AvatarFallback
                                className={`text-xs text-white ${getAvatarColor(row.original.name)}`}
                            >
                                {getInitials(row.original.name)}
                            </AvatarFallback>
                        </Avatar>
                        <span className="font-medium">{row.original.name}</span>
                    </div>
                );

                if (trashed) {
                    return display;
                }

                return (
                    <EditableCell
                        user={row.original}
                        field="name"
                        isEditing={
                            editingCell?.userId === row.original.id &&
                            editingCell?.field === 'name'
                        }
                        onStartEdit={() =>
                            onEditingCellChange({
                                userId: row.original.id,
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
            accessorKey: 'email',
            header: () => (
                <SortableHeader
                    title="Email"
                    column="email"
                    currentSort={sort}
                    currentDirection={direction}
                    search={search}
                    perPage={perPage}
                    createdFrom={createdFrom}
                    createdTo={createdTo}
                />
            ),
            cell: ({ row }) => {
                if (trashed) {
                    return row.original.email;
                }

                return (
                    <EditableCell
                        user={row.original}
                        field="email"
                        isEditing={
                            editingCell?.userId === row.original.id &&
                            editingCell?.field === 'email'
                        }
                        onStartEdit={() =>
                            onEditingCellChange({
                                userId: row.original.id,
                                field: 'email',
                            })
                        }
                        onStopEdit={() => onEditingCellChange(null)}
                    >
                        {row.original.email}
                    </EditableCell>
                );
            },
        },
        {
            accessorKey: 'role',
            header: () => (
                <SortableHeader
                    title="Role"
                    column="role"
                    currentSort={sort}
                    currentDirection={direction}
                    search={search}
                    perPage={perPage}
                    createdFrom={createdFrom}
                    createdTo={createdTo}
                />
            ),
            cell: ({ row }) => {
                const role = row.original.role;
                const variant =
                    role === 'admin'
                        ? 'destructive'
                        : role === 'moderator'
                          ? 'default'
                          : 'secondary';

                return (
                    <Badge variant={variant} className="capitalize">
                        {role}
                    </Badge>
                );
            },
        },
        {
            accessorKey: 'email_verified_at',
            header: () => (
                <SortableHeader
                    title="Email Verified"
                    column="email_verified_at"
                    currentSort={sort}
                    currentDirection={direction}
                    search={search}
                    perPage={perPage}
                    createdFrom={createdFrom}
                    createdTo={createdTo}
                />
            ),
            cell: ({ row }) => {
                const date = row.original.email_verified_at;

                return date ? (
                    <Badge
                        variant="outline"
                        className="border-green-600 bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-400"
                    >
                        <BadgeCheck
                            data-icon="inline-start"
                            className="h-3.5 w-3.5"
                        />
                        <RelativeDate value={date} />
                    </Badge>
                ) : (
                    <Badge variant="outline" className="text-muted-foreground">
                        <ShieldOff
                            data-icon="inline-start"
                            className="h-3.5 w-3.5"
                        />
                        Not enabled
                    </Badge>
                );
            },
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
                    createdFrom={createdFrom}
                    createdTo={createdTo}
                />
            ),
            cell: ({ row }) => <RelativeDate value={row.original.created_at} />,
        },
        {
            accessorKey: 'updated_at',
            header: () => (
                <SortableHeader
                    title="Updated"
                    column="updated_at"
                    currentSort={sort}
                    currentDirection={direction}
                    search={search}
                    perPage={perPage}
                    createdFrom={createdFrom}
                    createdTo={createdTo}
                />
            ),
            cell: ({ row }) => <RelativeDate value={row.original.updated_at} />,
        },
        {
            accessorKey: 'last_login_at',
            header: () => (
                <SortableHeader
                    title="Last Login"
                    column="last_login_at"
                    currentSort={sort}
                    currentDirection={direction}
                    search={search}
                    perPage={perPage}
                    createdFrom={createdFrom}
                    createdTo={createdTo}
                />
            ),
            cell: ({ row }) => (
                <RelativeDate value={row.original.last_login_at} />
            ),
        },
        {
            accessorKey: 'last_activity_at',
            header: () => (
                <SortableHeader
                    title="Last Activity"
                    column="last_activity_at"
                    currentSort={sort}
                    currentDirection={direction}
                    search={search}
                    perPage={perPage}
                    createdFrom={createdFrom}
                    createdTo={createdTo}
                />
            ),
            cell: ({ row }) => (
                <RelativeDate value={row.original.last_activity_at} />
            ),
        },
        {
            accessorKey: 'two_factor_confirmed_at',
            header: () => (
                <SortableHeader
                    title="2FA"
                    column="two_factor_confirmed_at"
                    currentSort={sort}
                    currentDirection={direction}
                    search={search}
                    perPage={perPage}
                    createdFrom={createdFrom}
                    createdTo={createdTo}
                />
            ),
            cell: ({ row }) => {
                const date = row.original.two_factor_confirmed_at;

                return date ? (
                    <Badge
                        variant="outline"
                        className="border-green-600 bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-400"
                    >
                        <BadgeCheck
                            data-icon="inline-start"
                            className="h-3.5 w-3.5"
                        />
                        <RelativeDate value={date} />
                    </Badge>
                ) : (
                    <Badge variant="outline" className="text-muted-foreground">
                        <ShieldOff
                            data-icon="inline-start"
                            className="h-3.5 w-3.5"
                        />
                        Not enabled
                    </Badge>
                );
            },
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
                              : 'Not enabled';
                      },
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
                    onDelete={onDelete}
                    onRestore={onRestore}
                    onForceDelete={onForceDelete}
                />
            ),
        },
    ];
}
