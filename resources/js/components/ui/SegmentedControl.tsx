import { Link } from '@inertiajs/react';

export interface SegmentOption {
    href: string;
    label: string;
    active: boolean;
    count?: number;
}

export function SegmentedControl({ options, label }: { options: SegmentOption[]; label: string }) {
    return (
        <nav aria-label={label} className="ui-segmented">
            {options.map((option) => (
                <Link
                    aria-current={option.active ? 'page' : undefined}
                    className={option.active ? 'is-active' : undefined}
                    href={option.href}
                    key={option.href + option.label}
                    preserveScroll
                >
                    {option.label}
                    {typeof option.count === 'number' && <span className="count">{option.count}</span>}
                </Link>
            ))}
        </nav>
    );
}
