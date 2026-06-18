import { Head, router, useForm } from '@inertiajs/react';
import { Trash2 } from 'lucide-react';
import { useState } from 'react';
import {
    destroyMedia,
    update,
} from '@/actions/App/Http/Controllers/Pages/GameManagementController';
import { GuidesTab } from '@/components/games/tabs/guides-tab';
import InputError from '@/components/input-error';
import { MediaUploader } from '@/components/media-uploader';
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { useFlash } from '@/hooks/use-flash';
import AppLayout from '@/layouts/app-layout';
import { dashboard } from '@/routes';
import { games as dashboardGames } from '@/routes/dashboard';
import { manage } from '@/routes/dashboard/games';
import type { BreadcrumbItem, Game, GameGuide, GameMedia } from '@/types';

interface Props {
    game: Game;
    gallery: GameMedia[];
    guides?: GameGuide[];
}

type ManageFormData = {
    _method: 'put';
    name: string;
    short_description: string;
    full_description: string;
    videos: string;
    cover: File | null;
    gallery: File[];
};

export default function Manage({ game, gallery, guides }: Props) {
    useFlash();

    const [deletingImage, setDeletingImage] = useState<number | null>(null);

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Panel', href: dashboard() },
        { title: 'Moje gry', href: dashboardGames() },
        { title: game.name, href: manage(game.slug) },
    ];

    const form = useForm<ManageFormData>({
        _method: 'put',
        name: game.name,
        short_description: game.short_description ?? '',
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

        form.post(update(game.slug).url, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                form.setData('cover', null);
                form.setData('gallery', []);
            },
        });
    }

    function deleteImage() {
        if (deletingImage === null) {
            return;
        }

        router.delete(destroyMedia([game.slug, deletingImage]).url, {
            preserveScroll: true,
            onFinish: () => setDeletingImage(null),
        });
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Zarządzaj – ${game.name}`} />

            <Tabs
                defaultValue="info"
                className="mx-auto w-full max-w-3xl gap-6 p-4 md:p-6"
            >
                <div className="overflow-x-auto">
                    <TabsList variant="line">
                        <TabsTrigger value="info">Informacje</TabsTrigger>
                        <TabsTrigger value="gallery">Galeria</TabsTrigger>
                        <TabsTrigger value="videos">Filmy</TabsTrigger>
                        <TabsTrigger value="guides">Poradniki</TabsTrigger>
                    </TabsList>
                </div>

                <TabsContent value="info">
                    <Card>
                        <CardHeader>
                            <CardTitle>Informacje o grze</CardTitle>
                            <CardDescription>
                                Zaktualizuj nazwę, opis i okładkę gry.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form
                                onSubmit={handleSubmit}
                                className="grid gap-4"
                            >
                                <div className="grid gap-2">
                                    <Label htmlFor="name">Nazwa</Label>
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
                                    <Label htmlFor="short">Krótki opis</Label>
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
                                    <Label htmlFor="full">
                                        Pełny opis (Markdown)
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
                                    label="Okładka"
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

                                <div>
                                    <Button
                                        type="submit"
                                        disabled={form.processing}
                                    >
                                        {form.processing
                                            ? 'Zapisywanie…'
                                            : 'Zapisz'}
                                    </Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="gallery">
                    <Card>
                        <CardHeader>
                            <CardTitle>Galeria</CardTitle>
                            <CardDescription>
                                Dodawaj i usuwaj zdjęcia z galerii gry.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="flex flex-col gap-6">
                            {gallery.length > 0 && (
                                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                                    {gallery.map((image) => (
                                        <div
                                            key={image.id}
                                            className="group relative overflow-hidden rounded-lg border"
                                        >
                                            <img
                                                src={
                                                    image.thumb_url ?? image.url
                                                }
                                                alt=""
                                                loading="lazy"
                                                className="aspect-video w-full object-cover"
                                            />
                                            <Button
                                                type="button"
                                                size="icon"
                                                variant="destructive"
                                                className="absolute top-1 right-1 h-7 w-7 opacity-0 transition-opacity group-hover:opacity-100"
                                                onClick={() =>
                                                    setDeletingImage(image.id)
                                                }
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    ))}
                                </div>
                            )}

                            <form
                                onSubmit={handleSubmit}
                                className="grid gap-4"
                            >
                                <MediaUploader
                                    id="gallery"
                                    label="Dodaj zdjęcia do galerii"
                                    multiple
                                    value={form.data.gallery}
                                    onChange={(files) =>
                                        form.setData('gallery', files)
                                    }
                                />
                                <InputError message={form.errors.gallery} />
                                <div>
                                    <Button
                                        type="submit"
                                        disabled={
                                            form.processing ||
                                            form.data.gallery.length === 0
                                        }
                                    >
                                        {form.processing
                                            ? 'Przesyłanie…'
                                            : 'Prześlij zdjęcia'}
                                    </Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="videos">
                    <Card>
                        <CardHeader>
                            <CardTitle>Filmy</CardTitle>
                            <CardDescription>
                                Linki do filmów YouTube, po jednym w wierszu.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form
                                onSubmit={handleSubmit}
                                className="grid gap-4"
                            >
                                <div className="grid gap-2">
                                    <Label htmlFor="videos">
                                        Linki YouTube
                                    </Label>
                                    <Textarea
                                        id="videos"
                                        rows={4}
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
                                        {form.processing
                                            ? 'Zapisywanie…'
                                            : 'Zapisz'}
                                    </Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="guides">
                    <GuidesTab guides={guides} />
                </TabsContent>
            </Tabs>

            <AlertDialog
                open={deletingImage !== null}
                onOpenChange={(open) => !open && setDeletingImage(null)}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Usunąć zdjęcie?</AlertDialogTitle>
                        <AlertDialogDescription>
                            Tej operacji nie można cofnąć.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Anuluj</AlertDialogCancel>
                        <AlertDialogAction onClick={deleteImage}>
                            Usuń
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </AppLayout>
    );
}
