import type { ReactNode } from 'react';

export function EmptyState({
    title,
    description,
    action,
}: {
    title: string;
    description?: string;
    action?: ReactNode;
}) {
    return (
        <div className="ui-empty">
            <p className="ui-empty-title">{title}</p>
            {description && <p className="ui-empty-desc">{description}</p>}
            {action && <div className="ui-empty-action">{action}</div>}
        </div>
    );
}
