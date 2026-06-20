import { Head, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { store } from '@/actions/App/Http/Controllers/Pages/GameController';
import InputError from '@/components/input-error';
import { MediaUploader } from '@/components/media-uploader';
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
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { GAME_CATEGORIES } from '@/lib/game-categories';
import { dashboard } from '@/routes';
import { games as dashboardGames } from '@/routes/dashboard';
import { suggest } from '@/routes/games';
import type { BreadcrumbItem } from '@/types';
import type { GameCategory } from '@/types/games';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Panel', href: dashboard() },
    { title: 'Moje gry', href: dashboardGames() },
    { title: 'Zaproponuj grę', href: suggest() },
];

type SuggestFormData = {
    name: string;
    short_description: string;
    category: GameCategory | '';
    full_description: string;
    videos: string;
    cover: File | null;
    gallery: File[];
};

export default function Suggest() {
    const form = useForm<SuggestFormData>({
        name: '',
        short_description: '',
        category: '',
        full_description: '',
        videos: '',
        cover: null,
        gallery: [],
    });

    const videoError = Object.entries(form.errors).find(([key]) =>
        key.startsWith('video_links'),
    )?.[1];

    function handleSubmit(event: FormEvent) {
        event.preventDefault();

        form.transform((data) => ({
            ...data,
            video_links: data.videos
                .split('\n')
                .map((line) => line.trim())
                .filter(Boolean),
        }));

        form.post(store().url, { forceFormData: true });
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Zaproponuj grę" />

            <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 p-4 md:p-6">
                <div className="mx-auto w-full max-w-2xl">
                    <Card>
                        <CardHeader>
                            <CardTitle>Zaproponuj grę</CardTitle>
                            <CardDescription>
                                Twoja propozycja zostanie sprawdzona, zanim
                                pojawi się publicznie.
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
                                        autoFocus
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
                                    <Label htmlFor="category">Kategoria</Label>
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
                                            <SelectValue placeholder="Wybierz kategorię" />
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
                                    label="Obraz okładki"
                                    multiple={false}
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
                                    label="Zdjęcia do galerii"
                                    multiple
                                    value={form.data.gallery}
                                    onChange={(files) =>
                                        form.setData('gallery', files)
                                    }
                                />

                                <div className="grid gap-2">
                                    <Label htmlFor="videos">
                                        Linki YouTube (po jednym w linii)
                                    </Label>
                                    <Textarea
                                        id="videos"
                                        rows={3}
                                        placeholder="https://www.youtube.com/watch?v=..."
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
                                            ? 'Wysyłanie…'
                                            : 'Wyślij propozycję'}
                                    </Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AppLayout>
    );
}
