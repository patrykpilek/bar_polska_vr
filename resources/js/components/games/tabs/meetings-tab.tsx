import { CalendarClock } from 'lucide-react';

export function MeetingsTab() {
    return (
        <div className="flex flex-col items-center gap-2 rounded-2xl border border-white/10 py-16 text-center">
            <CalendarClock className="size-8 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">
                Spotkania pojawią się wkrótce.
            </p>
        </div>
    );
}
