import { router } from '@inertiajs/react';
import { toast } from 'sonner';

import { bulkRestore } from '@/actions/App/Http/Controllers/Admin/AdminGameController';

const UNDO_WINDOW_MS = 5000;

export function showUndoDeleteToast(ids: number[]) {
    let restoring = false;

    toast.success(
        ids.length === 1 ? 'Game deleted.' : `${ids.length} games deleted.`,
        {
            duration: UNDO_WINDOW_MS,
            action: {
                label: 'Undo',
                onClick: () => {
                    if (restoring) {
                        return;
                    }

                    restoring = true;

                    const restoringToast = toast.loading('Restoring...');

                    router.post(
                        bulkRestore(),
                        { ids },
                        {
                            preserveScroll: true,
                            preserveState: true,
                            onFinish: () => toast.dismiss(restoringToast),
                        },
                    );
                },
            },
        },
    );
}
