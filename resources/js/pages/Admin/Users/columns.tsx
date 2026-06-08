import { SortableHeader } from '@/pages/Admin/Users/sortable-header';

export function getColumns({
    sort,
    direction,
    search,
    perPage,
}: {
    sort?: string;
    direction?: string;
    search?: string;
    perPage?: number;
}) {
    return [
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
    ];
}
