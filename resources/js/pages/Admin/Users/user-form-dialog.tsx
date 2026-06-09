import { useForm } from '@inertiajs/react';
import { useEffect } from 'react';
import {
    update,
} from '@/actions/App/Http/Controllers/Admin/AdminUserController';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { User } from '@/types';

interface Props {
    user: User | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export function UserFormDialog({ user, open, onOpenChange }: Props) {
    const { data, setData, put, processing, errors, reset, clearErrors } =
        useForm({
            name: '',
            email: '',
            password: '',
        });

    useEffect(() => {
        if (user) {
            setData({ name: user.name, email: user.email, password: '' });
            clearErrors();
        }
    }, [user]);

    function submit(e: React.FormEvent) {
        e.preventDefault();

        if (!user) {
            return;
        }

        put(update(user.id) as unknown as string, {
            // put(route('admin.users.update', user.id), {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                onOpenChange(false);
            },
        });

    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Edit user</DialogTitle>
                </DialogHeader>
                <form onSubmit={submit} className="mt-2 space-y-4">
                    <div className="space-y-1">
                        <Label htmlFor="edit-name">Name</Label>
                        <Input
                            id="edit-name"
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                        />
                        {errors.name && (
                            <p className="text-xs text-destructive">
                                {errors.name}
                            </p>
                        )}
                    </div>
                    <div className="space-y-1">
                        <Label htmlFor="edit-email">Email</Label>
                        <Input
                            id="edit-email"
                            type="email"
                            value={data.email}
                            onChange={(e) => setData('email', e.target.value)}
                        />
                        {errors.email && (
                            <p className="text-xs text-destructive">
                                {errors.email}
                            </p>
                        )}
                    </div>
                    <div className="space-y-1">
                        <Label htmlFor="edit-password">
                            Password{' '}
                            <span className="text-xs text-muted-foreground">
                                (leave blank to keep current)
                            </span>
                        </Label>
                        <Input
                            id="edit-password"
                            type="password"
                            value={data.password}
                            onChange={(e) =>
                                setData('password', e.target.value)
                            }
                            placeholder="••••••••"
                        />
                        {errors.password && (
                            <p className="text-xs text-destructive">
                                {errors.password}
                            </p>
                        )}
                    </div>
                    <Button
                        type="submit"
                        disabled={processing}
                        className="w-full"
                    >
                        {processing ? 'Saving...' : 'Save changes'}
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    );
}
