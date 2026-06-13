import { router } from '@inertiajs/react';
import { BadgeCheck, ShieldOff } from 'lucide-react';
import { useState } from 'react';
import { resetTwoFactor } from '@/actions/App/Http/Controllers/Admin/AdminUserController';
import { RelativeDate } from '@/components/relative-date';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import type { User } from '@/types';

interface Props {
    user: User;
    disabled: boolean;
}

export function SecuritySection({ user, disabled }: Props) {
    const [confirmReset, setConfirmReset] = useState(false);
    const [processing, setProcessing] = useState(false);
    const twoFactorEnabled = user.two_factor_confirmed_at !== null;

    function handleResetTwoFactor() {
        router.delete(resetTwoFactor(user.id), {
            preserveScroll: true,
            onStart: () => setProcessing(true),
            onFinish: () => setProcessing(false),
            onSuccess: () => setConfirmReset(false),
        });
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Security</CardTitle>
                <CardDescription>
                    Two-factor authentication and account activity
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    {twoFactorEnabled ? (
                        <Badge
                            variant="outline"
                            className="border-green-600 bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-400"
                        >
                            <BadgeCheck
                                data-icon="inline-start"
                                className="h-3.5 w-3.5"
                            />
                            2FA enabled{' '}
                            <RelativeDate
                                value={user.two_factor_confirmed_at}
                            />
                        </Badge>
                    ) : (
                        <Badge
                            variant="outline"
                            className="text-muted-foreground"
                        >
                            <ShieldOff
                                data-icon="inline-start"
                                className="h-3.5 w-3.5"
                            />
                            2FA not enabled
                        </Badge>
                    )}

                    <Button
                        variant="outline"
                        disabled={disabled || !twoFactorEnabled || processing}
                        onClick={() => setConfirmReset(true)}
                    >
                        Reset 2FA
                    </Button>
                </div>

                <Separator />

                <div className="grid gap-4 sm:grid-cols-2">
                    <div className="grid gap-1">
                        <span className="text-sm text-muted-foreground">
                            Last Login
                        </span>
                        <span className="text-sm font-medium">
                            <RelativeDate value={user.last_login_at} />
                        </span>
                    </div>
                    <div className="grid gap-1">
                        <span className="text-sm text-muted-foreground">
                            Last Activity
                        </span>
                        <span className="text-sm font-medium">
                            <RelativeDate value={user.last_activity_at} />
                        </span>
                    </div>
                </div>
            </CardContent>

            <AlertDialog open={confirmReset} onOpenChange={setConfirmReset}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>
                            Reset two-factor authentication?
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            Two-factor authentication will be disabled for{' '}
                            <strong>{user.name}</strong>. They will need to set
                            it up again.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleResetTwoFactor}
                            disabled={processing}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                            Reset 2FA
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </Card>
    );
}
