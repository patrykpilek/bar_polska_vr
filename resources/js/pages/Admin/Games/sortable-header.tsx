import { router } from '@inertiajs/react';
import { ArrowUpDown } from 'lucide-react';

import { index } from '@/actions/App/Http/Controllers/Admin/AdminGameController';
import { Button } from '@/components/ui/button';

interface Props {
    title: string;
    column: string;

    currentSort?: string;
    currentDirection?: string;

    search?: string;
    perPage?: number;
    status?: string;
    createdFrom?: string;
    createdTo?: string;
}

export function SortableHeader({
    title,
    column,
    currentSort,
    currentDirection,
    search,
    perPage,
    status,
    createdFrom,
    createdTo,
}: Props) {
    const handleSort = () => {
        const direction =
            currentSort === column && currentDirection === 'asc'
                ? 'desc'
                : 'asc';

        router.get(
            index(),
            {
                search,
                per_page: perPage,
                sort: column,
                direction,
                status,
                created_from: createdFrom,
                created_to: createdTo,
            },
            {
                preserveState: true,
                preserveScroll: true,
            },
        );
    };

    return (
        <Button variant="ghost" className="p-0" onClick={handleSort}>
            {title}
            <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
    );
}
