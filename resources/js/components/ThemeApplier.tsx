import { usePage } from '@inertiajs/react';
import { useEffect } from 'react';

interface SystemTheme {
    color_primary?: string;
    color_secondary?: string;
    color_tertiary?: string;
}

interface SharedProps {
    [key: string]: unknown;
    system: SystemTheme | null;
}

const DEFAULTS = {
    primary: '#5D87FF',
    secondary: '#2A3547',
    tertiary: '#FFAE1F',
};

export default function ThemeApplier() {
    const { props } = usePage<SharedProps>();

    useEffect(() => {
        const root = document.documentElement;
        root.style.setProperty('--theme-primary', props.system?.color_primary || DEFAULTS.primary);
        root.style.setProperty('--theme-secondary', props.system?.color_secondary || DEFAULTS.secondary);
        root.style.setProperty('--theme-tertiary', props.system?.color_tertiary || DEFAULTS.tertiary);
    }, [props.system?.color_primary, props.system?.color_secondary, props.system?.color_tertiary]);

    return null;
}
