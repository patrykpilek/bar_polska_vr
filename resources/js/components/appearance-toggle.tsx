import { Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAppearance } from '@/hooks/use-appearance';

export function AppearanceToggle() {
    const { resolvedAppearance, updateAppearance } = useAppearance();
    const isDark = resolvedAppearance === 'dark';

    return (
        <Button
            variant="ghost"
            size="icon"
            className="group h-9 w-9 cursor-pointer"
            onClick={() => updateAppearance(isDark ? 'light' : 'dark')}
            aria-label={isDark ? 'Włącz jasny motyw' : 'Włącz ciemny motyw'}
        >
            {isDark ? (
                <Sun className="!size-5 opacity-80 group-hover:opacity-100" />
            ) : (
                <Moon className="!size-5 opacity-80 group-hover:opacity-100" />
            )}
        </Button>
    );
}
