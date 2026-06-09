import { router } from '@inertiajs/react';
import { useState } from 'react';
import { index } from '@/actions/App/Http/Controllers/Admin/AdminUserController';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface Props {
    search: string;
    trashed: boolean;
}

export function DataTableToolbar({ search, trashed }: Props) {
    const [value, setValue] = useState(search);

    const handleSearch = (val: string) => {
        setValue(val);
        router.get(
            index(),
            { search: val, trashed },
            { preserveScroll: true, preserveState: true, replace: true },
        );
    };

    const handleTabChange = (val: string) => {
        router.get(
            index(),
            { trashed: val === 'trashed', search: '' },
            { preserveScroll: true, preserveState: true },
        );
    };

    return (
        <div className="space-y-4 px-4 lg:px-6">
            <Tabs
                defaultValue={trashed ? 'trashed' : 'active'}
                onValueChange={handleTabChange}
            >
                <TabsList>
                    <TabsTrigger value="active">Active</TabsTrigger>
                    <TabsTrigger value="trashed">Trashed</TabsTrigger>
                </TabsList>
            </Tabs>

            <Input
                placeholder={
                    trashed ? 'Search trashed users...' : 'Search users...'
                }
                value={value}
                onChange={(e) => handleSearch(e.target.value)}
                className="max-w-sm"
            />
        </div>
    );
}
