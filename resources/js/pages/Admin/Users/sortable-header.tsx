import { router } from '@inertiajs/react';
import { ArrowUpDown } from 'lucide-react';

import { index } from '@/actions/App/Http/Controllers/Admin/AdminUserController';
import { Button } from '@/components/ui/button';

interface Props {
    title: string;
    column: string;

    currentSort?: string;
    currentDirection?: string;

    search?: string;
    perPage?: number;
}

export function SortableHeader({
    title,
    column,
    currentSort,
    currentDirection,
    search,
    perPage,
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
