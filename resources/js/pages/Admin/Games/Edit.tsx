import { Deferred, Head, router, useForm } from '@inertiajs/react';
import { Check, X } from 'lucide-react';
import {
    approve,
    destroy,
    reject,
    update,
} from '@/actions/App/Http/Controllers/Admin/AdminGameController';
import {
    approve as approveMembership,
    reject as rejectMembership,
    remove as removeMember,
} from '@/actions/App/Http/Controllers/Admin/AdminGameMembershipController';
import { GameStatusBadge } from '@/components/game-status-badge';
import { CommunitySkeleton } from '@/components/games/community/community-skeleton';
import { Members } from '@/components/games/community/members';
import { PendingRequests } from '@/components/games/community/pending-requests';
import InputError from '@/components/input-error';
import { MediaUploader } from '@/components/media-uploader';
import { RelativeDate } from '@/components/relative-date';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { useFlash } from '@/hooks/use-flash';
import AdminLayout from '@/layouts/admin-layout';
import { GAME_CATEGORIES } from '@/lib/game-categories';
import { dashboard as dashboardIndex } from '@/routes/admin';
import { index as gamesIndex } from '@/routes/admin/games';
import type {
    BreadcrumbItem,
    Game,
    GameMemberDetail,
    PendingMembership,
} from '@/types';
import type { GameCategory } from '@/types/games';

interface Props {
    game: Game;
    pendingMemberships?: PendingMembership[];
    members?: GameMemberDetail[];
}

type EditFormData = {
    _method: 'put';
    name: string;
    short_description: string;
    category: GameCategory | '';
    full_description: string;
    videos: string;
    cover: File | null;
    gallery: File[];
};

export default function Edit({ game, pendingMemberships, members }: Props) {
    useFlash();

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: dashboardIndex() },
        { title: 'Games', href: gamesIndex() },
        { title: game.name, href: gamesIndex() },
    ];

    const form = useForm<EditFormData>({
        _method: 'put',
        name: game.name,
        short_description: game.short_description ?? '',
        category: game.category ?? '',
        full_description: game.full_description ?? '',
        videos: (game.video_links ?? []).join('\n'),
        cover: null,
        gallery: [],
    });

    const videoError = Object.entries(form.errors).find(([key]) =>
        key.startsWith('video_links'),
    )?.[1];

    function handleSubmit(event: React.FormEvent) {
        event.preventDefault();

        form.transform((data) => ({
            ...data,
            video_links: data.videos
                .split('\n')
                .map((line) => line.trim())
                .filter(Boolean),
        }));

        form.post(update(game.id).url, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => form.setData('cover', null),
        });
    }

    function handleApprove() {
        router.post(approve(game.id), {}, { preserveScroll: true });
    }

    function handleReject() {
        router.post(reject(game.id), {}, { preserveScroll: true });
    }

    function handleDelete() {
        router.delete(destroy(game.id), {
            onSuccess: () => router.visit(gamesIndex().url),
        });
    }

    return (
        <AdminLayout breadcrumbs={breadcrumbs}>
            <Head title={`Edit ${game.name}`} />

            <Tabs
                defaultValue="details"
                className="mx-auto w-full max-w-3xl gap-6 p-4 md:p-6"
            >
                <TabsList variant="line">
                    <TabsTrigger value="details">Details</TabsTrigger>
                    <TabsTrigger value="community">Community</TabsTrigger>
                </TabsList>

                <TabsContent value="details" className="flex flex-col gap-6">
                    {/* Approval */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-3">
                                Approval status
                                <GameStatusBadge status={game.status} />
                            </CardTitle>
                            <CardDescription>
                                {game.approver
                                    ? `Approved by ${game.approver.name}`
                                    : 'Approved games require a cover image.'}
                                {game.approved_at && (
                                    <>
                                        {' · '}
                                        <RelativeDate
                                            value={game.approved_at}
                                        />
                                    </>
                                )}
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="flex gap-2">
                            {game.status !== 'approved' && (
                                <Button onClick={handleApprove}>
                                    <Check className="mr-2 h-4 w-4" />
                                    Approve
                                </Button>
                            )}
                            {game.status !== 'rejected' && (
                                <Button
                                    variant="outline"
                                    onClick={handleReject}
                                >
                                    <X className="mr-2 h-4 w-4" />
                                    Reject
                                </Button>
                            )}
                        </CardContent>
                    </Card>

                    {/* Details + media */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Game details</CardTitle>
                            <CardDescription>
                                Update the game information, media and videos.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form
                                onSubmit={handleSubmit}
                                className="grid gap-4"
                            >
                                <div className="grid gap-2">
                                    <Label htmlFor="name">Name</Label>
                                    <Input
                                        id="name"
                                        value={form.data.name}
                                        onChange={(e) =>
                                            form.setData('name', e.target.value)
                                        }
                                    />
                                    <InputError message={form.errors.name} />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="short">
                                        Short description
                                    </Label>
                                    <Input
                                        id="short"
                                        value={form.data.short_description}
                                        onChange={(e) =>
                                            form.setData(
                                                'short_description',
                                                e.target.value,
                                            )
                                        }
                                    />
                                    <InputError
                                        message={form.errors.short_description}
                                    />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="category">Category</Label>
                                    <Select
                                        value={form.data.category}
                                        onValueChange={(value) =>
                                            form.setData(
                                                'category',
                                                value as GameCategory,
                                            )
                                        }
                                    >
                                        <SelectTrigger id="category">
                                            <SelectValue placeholder="Select a category" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {GAME_CATEGORIES.map((category) => (
                                                <SelectItem
                                                    key={category.value}
                                                    value={category.value}
                                                >
                                                    {category.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <InputError
                                        message={form.errors.category}
                                    />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="full">
                                        Full description (Markdown)
                                    </Label>
                                    <Textarea
                                        id="full"
                                        rows={6}
                                        value={form.data.full_description}
                                        onChange={(e) =>
                                            form.setData(
                                                'full_description',
                                                e.target.value,
                                            )
                                        }
                                    />
                                    <InputError
                                        message={form.errors.full_description}
                                    />
                                </div>

                                <MediaUploader
                                    id="cover"
                                    label="Cover image"
                                    multiple={false}
                                    existingPreviewUrl={game.cover_url}
                                    value={
                                        form.data.cover ? [form.data.cover] : []
                                    }
                                    onChange={(files) =>
                                        form.setData('cover', files[0] ?? null)
                                    }
                                />
                                <InputError message={form.errors.cover} />

                                <MediaUploader
                                    id="gallery"
                                    label="Add gallery images"
                                    multiple
                                    value={form.data.gallery}
                                    onChange={(files) =>
                                        form.setData('gallery', files)
                                    }
                                />

                                <div className="grid gap-2">
                                    <Label htmlFor="videos">
                                        YouTube links (one per line)
                                    </Label>
                                    <Textarea
                                        id="videos"
                                        rows={3}
                                        value={form.data.videos}
                                        onChange={(e) =>
                                            form.setData(
                                                'videos',
                                                e.target.value,
                                            )
                                        }
                                    />
                                    <InputError message={videoError} />
                                </div>

                                <div>
                                    <Button
                                        type="submit"
                                        disabled={form.processing}
                                    >
                                        {form.processing ? 'Saving…' : 'Save'}
                                    </Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>

                    {/* Danger zone */}
                    <Card className="border-destructive/40">
                        <CardHeader>
                            <CardTitle className="text-destructive">
                                Danger zone
                            </CardTitle>
                            <CardDescription>
                                Move this game to trash. It can be restored
                                later.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Button
                                variant="destructive"
                                onClick={handleDelete}
                            >
                                Move to trash
                            </Button>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="community" className="flex flex-col gap-6">
                    <Deferred
                        data="pendingMemberships"
                        fallback={<CommunitySkeleton />}
                    >
                        <PendingRequests
                            pendingMemberships={pendingMemberships ?? []}
                            onApprove={(membership) =>
                                router.post(
                                    approveMembership([game.id, membership.id]),
                                    {},
                                    { preserveScroll: true },
                                )
                            }
                            onReject={(membership) =>
                                router.post(
                                    rejectMembership([game.id, membership.id]),
                                    {},
                                    { preserveScroll: true },
                                )
                            }
                        />
                    </Deferred>

                    <Deferred data="members" fallback={<CommunitySkeleton />}>
                        <Members
                            members={members ?? []}
                            onRemove={(member) =>
                                router.delete(
                                    removeMember([game.id, member.id]).url,
                                    { preserveScroll: true },
                                )
                            }
                        />
                    </Deferred>
                </TabsContent>
            </Tabs>
        </AdminLayout>
    );
}
