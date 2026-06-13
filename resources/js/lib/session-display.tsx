import {
    AppWindow,
    Chrome,
    Globe,
    Monitor,
    MonitorSmartphone,
    Smartphone,
    Tablet,
} from 'lucide-react';
import type { LucideProps } from 'lucide-react';
import type { ReactElement } from 'react';
import type { UserSession } from '@/types';

const deviceIcons = {
    Desktop: Monitor,
    Mobile: Smartphone,
    Tablet: Tablet,
} as const;

/**
 * Render a Lucide icon for a detected device type. Lucide ships device-shaped
 * icons, so these map cleanly.
 */
export function deviceIcon(
    device: UserSession['device'],
    props?: LucideProps,
): ReactElement {
    const Icon =
        deviceIcons[device as keyof typeof deviceIcons] ?? MonitorSmartphone;

    return <Icon {...props} />;
}

/**
 * Lucide no longer ships most browser brand icons, so the text label is the
 * primary signal and the icon is decorative.
 */
export function browserIcon(
    browser: string,
    props?: LucideProps,
): ReactElement {
    const Icon = browser === 'Chrome' ? Chrome : Globe;

    return <Icon {...props} />;
}

/**
 * Operating systems have no dedicated Lucide brand icons; use a neutral glyph
 * alongside the text label.
 */
export function osIcon(_os: string, props?: LucideProps): ReactElement {
    return <AppWindow {...props} />;
}
