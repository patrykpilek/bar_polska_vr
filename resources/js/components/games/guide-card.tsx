import { BookOpen } from 'lucide-react';
import { RelativeDate } from '@/components/relative-date';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import type { GameGuide } from '@/types';

export function GuideCard({ guide }: { guide: GameGuide }) {
    return (
        <Card className="gap-4">
            <CardHeader>
                <CardTitle className="flex items-start gap-2 text-base text-gray-900 dark:text-white">
                    <BookOpen className="mt-0.5 size-4 shrink-0 text-gray-600 dark:text-gray-400" />
                    {guide.title}
                </CardTitle>
                {guide.excerpt && (
                    <CardDescription>{guide.excerpt}</CardDescription>
                )}
            </CardHeader>
            <CardContent className="flex flex-wrap items-center gap-x-2 text-sm text-gray-600 dark:text-gray-400">
                {guide.author && <span>{guide.author.name}</span>}
                {guide.author && guide.published_at && <span>·</span>}
                {guide.published_at && (
                    <RelativeDate value={guide.published_at} />
                )}
            </CardContent>
        </Card>
    );
}
