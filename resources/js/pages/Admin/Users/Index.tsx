import { Head } from '@inertiajs/react';
import AdminLayout from '@/layouts/admin-layout';
import { SectionCards } from '@/pages/Admin/Users/section-cards';
import { index as usersIndex } from '@/routes/admin/users';
import type { BreadcrumbItem } from '@/types';
import type { PaginatedData, User } from '@/types';
import { getColumns } from './columns';
import { DataTable } from './data-table';
import { DataTableToolbar } from './data-table-toolbar';


const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Users',
        href: usersIndex(),
    },
];

interface Props {
    users: PaginatedData<User>;

    filters: {
        search: string;
        sort: string,
        direction: string,
    };
}

export default function Index({ users, filters}: Props) {

    return (
        <AdminLayout breadcrumbs={breadcrumbs}>
            <Head title="Users" />
            <div className="flex flex-1 flex-col">
                <div className="@container/main flex flex-1 flex-col gap-2">
                    <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
                        <SectionCards />

                        <DataTableToolbar search={filters.search} />

                        <DataTable
                            columns={getColumns({
                                sort: filters.sort,
                                direction: filters.direction,
                                search: filters.search,
                                perPage: users.per_page,
                            })}
                            data={users.data}
                            pagination={users}
                            search={filters.search}
                            sort={filters.sort}
                            direction={filters.direction}
                        />
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
