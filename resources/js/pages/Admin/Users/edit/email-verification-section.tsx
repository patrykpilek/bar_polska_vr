import { router } from '@inertiajs/react';
import { BadgeCheck, ShieldOff } from 'lucide-react';
import { useState } from 'react';
import {
    unverifyEmail,
    verifyEmail,
} from '@/actions/App/Http/Controllers/Admin/AdminUserController';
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
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from '@/components/ui/tooltip';
import type { User } from '@/types';

interface Props {
    user: User;
    isSelf: boolean;
    disabled: boolean;
}

export function EmailVerificationSection({ user, isSelf, disabled }: Props) {
    const [confirmUnverify, setConfirmUnverify] = useState(false);
    const [processing, setProcessing] = useState(false);
    const verified = user.email_verified_at !== null;

    function handleVerify() {
        router.post(
            verifyEmail(user.id),
            {},
            {
                preserveScroll: true,
                onStart: () => setProcessing(true),
                onFinish: () => setProcessing(false),
            },
        );
    }

    function handleUnverify() {
        router.delete(unverifyEmail(user.id), {
            preserveScroll: true,
            onStart: () => setProcessing(true),
            onFinish: () => setProcessing(false),
            onSuccess: () => setConfirmUnverify(false),
        });
    }

    const unverifyButton = (
        <Button
            variant="outline"
            disabled={disabled || isSelf || processing}
            onClick={() => setConfirmUnverify(true)}
        >
            Unverify Email
        </Button>
    );

    return (
        <Card>
            <CardHeader>
                <CardTitle>Email Verification</CardTitle>
                <CardDescription>
                    Manage the verification status of the user's email address
                </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap items-center justify-between gap-4">
                {verified ? (
                    <Badge
                        variant="outline"
                        className="border-green-600 bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-400"
                    >
                        <BadgeCheck
                            data-icon="inline-start"
                            className="h-3.5 w-3.5"
                        />
                        Verified <RelativeDate value={user.email_verified_at} />
                    </Badge>
                ) : (
                    <Badge variant="outline" className="text-muted-foreground">
                        <ShieldOff
                            data-icon="inline-start"
                            className="h-3.5 w-3.5"
                        />
                        Unverified
                    </Badge>
                )}

                {verified ? (
                    isSelf ? (
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <span tabIndex={0}>{unverifyButton}</span>
                            </TooltipTrigger>
                            <TooltipContent>
                                You cannot unverify your own email.
                            </TooltipContent>
                        </Tooltip>
                    ) : (
                        unverifyButton
                    )
                ) : (
                    <Button
                        disabled={disabled || processing}
                        onClick={handleVerify}
                    >
                        Verify Email
                    </Button>
                )}
            </CardContent>

            <AlertDialog
                open={confirmUnverify}
                onOpenChange={setConfirmUnverify}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Unverify email?</AlertDialogTitle>
                        <AlertDialogDescription>
                            <strong>{user.name}</strong> will need to verify
                            their email address again before accessing verified
                            areas.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleUnverify}
                            disabled={processing}
                        >
                            Unverify
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </Card>
    );
}
