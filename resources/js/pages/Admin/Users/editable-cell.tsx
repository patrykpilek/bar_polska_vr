import { router } from '@inertiajs/react';
import { LoaderCircle } from 'lucide-react';
import { useRef, useState } from 'react';

import { inlineUpdate } from '@/actions/App/Http/Controllers/Admin/AdminUserController';
import { Input } from '@/components/ui/input';
import type { User } from '@/types';

export type EditableField = 'name' | 'email';

export interface EditingCell {
    userId: number;
    field: EditableField;
}

interface Props {
    user: User;
    field: EditableField;
    isEditing: boolean;
    onStartEdit: () => void;
    onStopEdit: () => void;
    children: React.ReactNode;
}

export function EditableCell({
    user,
    field,
    isEditing,
    onStartEdit,
    onStopEdit,
    children,
}: Props) {
    if (!isEditing) {
        return (
            <button
                type="button"
                onClick={onStartEdit}
                title="Click to edit"
                className="w-full cursor-pointer rounded-sm text-left outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
                {children}
            </button>
        );
    }

    return (
        <InlineCellEditor user={user} field={field} onStopEdit={onStopEdit} />
    );
}

function InlineCellEditor({
    user,
    field,
    onStopEdit,
}: {
    user: User;
    field: EditableField;
    onStopEdit: () => void;
}) {
    const [value, setValue] = useState(user[field]);
    const [error, setError] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);
    const savingRef = useRef(false);
    const cancelledRef = useRef(false);
    const inputRef = useRef<HTMLInputElement>(null);

    function save() {
        if (savingRef.current || cancelledRef.current) {
            return;
        }

        if (value === user[field]) {
            onStopEdit();

            return;
        }

        savingRef.current = true;

        router.patch(
            inlineUpdate(user.id),
            { [field]: value },
            {
                preserveScroll: true,
                onStart: () => setSaving(true),
                onFinish: () => {
                    savingRef.current = false;
                    setSaving(false);
                },
                onSuccess: () => onStopEdit(),
                onError: (errors) => {
                    setError(errors[field] ?? 'Could not save changes.');
                    requestAnimationFrame(() => inputRef.current?.focus());
                },
            },
        );
    }

    function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
        if (e.key === 'Enter') {
            e.preventDefault();
            save();
        } else if (e.key === 'Escape') {
            cancelledRef.current = true;
            onStopEdit();
        }
    }

    function handleBlur() {
        if (!savingRef.current && !cancelledRef.current) {
            save();
        }
    }

    return (
        <div className="relative">
            <Input
                ref={inputRef}
                type={field === 'email' ? 'email' : 'text'}
                value={value}
                autoFocus
                onFocus={(e) => e.target.select()}
                disabled={saving}
                aria-invalid={!!error}
                onChange={(e) => {
                    setValue(e.target.value);
                    setError(null);
                }}
                onKeyDown={handleKeyDown}
                onBlur={handleBlur}
                className="h-8"
            />
            {saving && (
                <LoaderCircle className="absolute top-2 right-2 h-4 w-4 animate-spin text-muted-foreground" />
            )}
            {error && <p className="mt-1 text-xs text-destructive">{error}</p>}
        </div>
    );
}
