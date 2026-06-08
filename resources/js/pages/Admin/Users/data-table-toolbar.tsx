import { router } from '@inertiajs/react';
import { useState } from 'react';
import { index } from '@/actions/App/Http/Controllers/Admin/AdminUserController';
import { Input } from '@/components/ui/input';

interface Props {
    search: string;
}

export function DataTableToolbar({ search }: Props) {
    const [value, setValue] = useState(search);

    const handleSearch = (value: string) => {
        setValue(value);

        router.get(
            index(),
            {
                search: value,
            },
            {
                preserveScroll: true,
                preserveState: true,
                replace: true,
            },
        );
    };

    return (
        <div className="px-4 flex items-center py-4 lg:px-6">
            <Input
                placeholder="Search users..."
                value={value}
                onChange={(e) => handleSearch(e.target.value)}
                className="max-w-sm"
            />
        </div>
    );
}
