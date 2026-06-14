import { router } from '@inertiajs/react';
import {
    ChevronLeft,
    ChevronRight,
    ChevronsLeft,
    ChevronsRight,
} from 'lucide-react';
import { index } from '@/actions/App/Http/Controllers/Admin/AdminGameController';

import { Button } from '@/components/ui/button';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';

interface Props {
    currentPage: number;
    lastPage: number;
    perPage: number;
    total: number;
    search?: string;
    status?: string;
    createdFrom?: string;
    createdTo?: string;
    onRowSelectionChange: (selection: Record<string, boolean>) => void;
}

export function DataTablePagination({
    currentPage,
    lastPage,
    perPage,
    total,
    search,
    status,
    createdFrom,
    createdTo,
    onRowSelectionChange,
}: Props) {
    const visitPage = (page: number) => {
        onRowSelectionChange({});
        router.get(
            index(),
            {
                page,
                per_page: perPage,
                search,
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
        <div className="flex items-center justify-between px-2">
            <div className="text-sm text-muted-foreground">
                Total games: {total}
            </div>

            <div className="flex items-center gap-6">
                <div className="flex items-center gap-2">
                    <span className="text-sm">Rows per page</span>

                    <Select
                        value={String(perPage)}
                        onValueChange={(value) => {
                            router.get(
                                index(),
                                {
                                    per_page: value,
                                    page: 1,
                                    search,
                                    status,
                                    created_from: createdFrom,
                                    created_to: createdTo,
                                },
                                {
                                    preserveState: true,
                                    preserveScroll: true,
                                },
                            );
                        }}
                    >
                        <SelectTrigger className="w-[80px]">
                            <SelectValue />
                        </SelectTrigger>

                        <SelectContent>
                            {[10, 25, 50, 100].map((size) => (
                                <SelectItem key={size} value={String(size)}>
                                    {size}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                <div className="text-sm font-medium">
                    Page {currentPage} of {lastPage}
                </div>

                <div className="flex items-center gap-2">
                    <Button
                        size="icon"
                        variant="outline"
                        onClick={() => visitPage(1)}
                        disabled={currentPage === 1}
                    >
                        <ChevronsLeft />
                    </Button>

                    <Button
                        size="icon"
                        variant="outline"
                        onClick={() => visitPage(currentPage - 1)}
                        disabled={currentPage === 1}
                    >
                        <ChevronLeft />
                    </Button>

                    <Button
                        size="icon"
                        variant="outline"
                        onClick={() => visitPage(currentPage + 1)}
                        disabled={currentPage === lastPage}
                    >
                        <ChevronRight />
                    </Button>

                    <Button
                        size="icon"
                        variant="outline"
                        onClick={() => visitPage(lastPage)}
                        disabled={currentPage === lastPage}
                    >
                        <ChevronsRight />
                    </Button>
                </div>
            </div>
        </div>
    );
}
