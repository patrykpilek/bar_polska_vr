import { useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { store } from '@/actions/App/Http/Controllers/Pages/GameController';
import InputError from '@/components/input-error';
import { MediaUploader } from '@/components/media-uploader';
import { SiteShell } from '@/components/site-shell';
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
import { Textarea } from '@/components/ui/textarea';

type SuggestFormData = {
    name: string;
    short_description: string;
    full_description: string;
    videos: string;
    cover: File | null;
    gallery: File[];
};

export default function Suggest() {
    const form = useForm<SuggestFormData>({
        name: '',
        short_description: '',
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
        <SiteShell title="Suggest a game">
            <div className="mx-auto max-w-2xl">
                <Card>
                    <CardHeader>
                        <CardTitle>Suggest a game</CardTitle>
                        <CardDescription>
                            Your suggestion will be reviewed before it appears
                            publicly.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="grid gap-4">
                            <div className="grid gap-2">
                                <Label htmlFor="name">Name</Label>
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
                                <Label htmlFor="short">Short description</Label>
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
                                value={form.data.cover ? [form.data.cover] : []}
                                onChange={(files) =>
                                    form.setData('cover', files[0] ?? null)
                                }
                            />
                            <InputError message={form.errors.cover} />

                            <MediaUploader
                                id="gallery"
                                label="Gallery images"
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
                                    placeholder="https://www.youtube.com/watch?v=..."
                                    value={form.data.videos}
                                    onChange={(e) =>
                                        form.setData('videos', e.target.value)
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
                                        ? 'Submitting…'
                                        : 'Submit suggestion'}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </SiteShell>
    );
}
