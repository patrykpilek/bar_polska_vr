import { Deferred, router } from '@inertiajs/react';
import { LogOut, MapPin, Trash2 } from 'lucide-react';
import { useState } from 'react';
import {
    destroyOtherSessions,
    destroySession,
    forceLogout,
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
    CardFooter,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from '@/components/ui/tooltip';
import { browserIcon, deviceIcon, osIcon } from '@/lib/session-display';
import type { User, UserSession } from '@/types';

interface Props {
    user: User;
    sessions?: UserSession[];
    isSelf: boolean;
}

const DASH = '—';

export function SessionsSection({ user, sessions, isSelf }: Props) {
    const [sessionToDelete, setSessionToDelete] = useState<UserSession | null>(
        null,
    );
    const [confirmRevokeOthers, setConfirmRevokeOthers] = useState(false);
    const [confirmForceLogout, setConfirmForceLogout] = useState(false);
    const [processing, setProcessing] = useState(false);

    const hasOtherSessions = (sessions ?? []).some(
        (session) => !session.is_current_device,
    );

    function reloadSessions() {
        router.reload({ only: ['sessions'] });
    }

    function handleDeleteSession() {
        if (!sessionToDelete) {
            return;
        }

        router.delete(
            destroySession({ user: user.id, session: sessionToDelete.id }),
            {
                preserveScroll: true,
                onStart: () => setProcessing(true),
                onFinish: () => setProcessing(false),
                onSuccess: () => {
                    setSessionToDelete(null);
                    reloadSessions();
                },
            },
        );
    }

    function handleRevokeOthers() {
        router.delete(destroyOtherSessions(user.id), {
            preserveScroll: true,
            onStart: () => setProcessing(true),
            onFinish: () => setProcessing(false),
            onSuccess: () => {
                setConfirmRevokeOthers(false);
                reloadSessions();
            },
        });
    }

    function handleForceLogout() {
        router.post(
            forceLogout(user.id),
            {},
            {
                preserveScroll: true,
                onStart: () => setProcessing(true),
                onFinish: () => setProcessing(false),
                onSuccess: () => {
                    setConfirmForceLogout(false);
                    reloadSessions();
                },
            },
        );
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Active Sessions</CardTitle>
                <CardDescription>
                    Devices and locations where this account is signed in
                </CardDescription>
            </CardHeader>

            <CardContent>
                <Deferred data="sessions" fallback={<SessionsSkeleton />}>
                    {sessions && sessions.length > 0 ? (
                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Device</TableHead>
                                        <TableHead>Browser</TableHead>
                                        <TableHead>OS</TableHead>
                                        <TableHead>Location</TableHead>
                                        <TableHead>IP Address</TableHead>
                                        <TableHead>User Agent</TableHead>
                                        <TableHead>Login</TableHead>
                                        <TableHead>Last Activity</TableHead>
                                        <TableHead className="text-right">
                                            Actions
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {sessions.map((session) => (
                                        <SessionRow
                                            key={session.id}
                                            session={session}
                                            onDelete={() =>
                                                setSessionToDelete(session)
                                            }
                                        />
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    ) : (
                        <p className="py-6 text-center text-sm text-muted-foreground">
                            No active sessions for this user.
                        </p>
                    )}
                </Deferred>
            </CardContent>

            <CardFooter className="flex flex-wrap justify-end gap-3">
                <Button
                    variant="outline"
                    disabled={!hasOtherSessions || processing}
                    onClick={() => setConfirmRevokeOthers(true)}
                >
                    <Trash2 data-icon="inline-start" className="h-4 w-4" />
                    Revoke other sessions
                </Button>
                <Button
                    variant="destructive"
                    disabled={!hasOtherSessions || processing}
                    onClick={() => setConfirmForceLogout(true)}
                >
                    <LogOut data-icon="inline-start" className="h-4 w-4" />
                    Force logout user
                </Button>
            </CardFooter>

            <AlertDialog
                open={sessionToDelete !== null}
                onOpenChange={(open) => !open && setSessionToDelete(null)}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>
                            Revoke this session?
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            The session on{' '}
                            <strong>{sessionToDelete?.device}</strong> (
                            {sessionToDelete?.browser}) will be signed out
                            immediately.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleDeleteSession}
                            disabled={processing}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                            Revoke session
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            <AlertDialog
                open={confirmRevokeOthers}
                onOpenChange={setConfirmRevokeOthers}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>
                            Revoke all other sessions?
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            Every session for <strong>{user.name}</strong> will
                            be signed out{isSelf && ', except your current one'}
                            .
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleRevokeOthers}
                            disabled={processing}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                            Revoke sessions
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            <AlertDialog
                open={confirmForceLogout}
                onOpenChange={setConfirmForceLogout}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Force logout user?</AlertDialogTitle>
                        <AlertDialogDescription>
                            <strong>{user.name}</strong> will be immediately
                            signed out of every device
                            {isSelf
                                ? '. Your current session will stay active.'
                                : '.'}
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleForceLogout}
                            disabled={processing}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                            Force logout
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </Card>
    );
}

function SessionRow({
    session,
    onDelete,
}: {
    session: UserSession;
    onDelete: () => void;
}) {
    const iconProps = { className: 'size-4 text-muted-foreground' };

    return (
        <TableRow>
            <TableCell>
                <div className="flex items-center gap-2 whitespace-nowrap">
                    {deviceIcon(session.device, iconProps)}
                    <span>{session.device}</span>
                    {session.is_current_device && (
                        <Badge variant="outline">Current Session</Badge>
                    )}
                </div>
            </TableCell>
            <TableCell>
                <div className="flex items-center gap-2 whitespace-nowrap">
                    {browserIcon(session.browser, iconProps)}
                    {session.browser}
                </div>
            </TableCell>
            <TableCell>
                <div className="flex items-center gap-2 whitespace-nowrap">
                    {osIcon(session.os, iconProps)}
                    {session.os}
                </div>
            </TableCell>
            <TableCell>
                <div className="flex items-center gap-1.5 whitespace-nowrap">
                    <MapPin className="size-3.5 text-muted-foreground" />
                    {session.location}
                </div>
            </TableCell>
            <TableCell className="whitespace-nowrap tabular-nums">
                {session.ip_address ?? DASH}
            </TableCell>
            <TableCell className="max-w-[180px]">
                {session.user_agent ? (
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <span className="block truncate text-muted-foreground">
                                {session.user_agent}
                            </span>
                        </TooltipTrigger>
                        <TooltipContent className="max-w-sm break-all">
                            {session.user_agent}
                        </TooltipContent>
                    </Tooltip>
                ) : (
                    DASH
                )}
            </TableCell>
            <TableCell className="whitespace-nowrap">
                <RelativeDate value={session.login_at} />
            </TableCell>
            <TableCell className="whitespace-nowrap">
                <RelativeDate value={session.last_activity} />
            </TableCell>
            <TableCell className="text-right">
                {!session.is_current_device && (
                    <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label="Revoke session"
                        onClick={onDelete}
                    >
                        <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                )}
            </TableCell>
        </TableRow>
    );
}

function SessionsSkeleton() {
    return (
        <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="flex items-center gap-4">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="h-4 w-28" />
                    <Skeleton className="ml-auto h-8 w-8" />
                </div>
            ))}
        </div>
    );
}
