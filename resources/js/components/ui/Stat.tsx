import type { ReactNode } from 'react';

export function Stat({
    label,
    value,
    hint,
    icon,
}: {
    label: string;
    value: ReactNode;
    hint?: string;
    icon?: ReactNode;
}) {
    return (
        <div className="ui-stat">
            <div className="ui-stat-top">
                <p className="ui-stat-label">{label}</p>
                {icon && <span className="ui-stat-icon">{icon}</span>}
            </div>
            <p className="ui-stat-value">{value}</p>
            {hint && <p className="ui-stat-hint">{hint}</p>}
        </div>
    );
}
