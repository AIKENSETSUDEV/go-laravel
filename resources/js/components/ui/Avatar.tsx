export function initialsFromName(name: string) {
    return name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? '')
        .join('');
}

export function Avatar({
    name,
    size = 'md',
    className = '',
}: {
    name: string;
    size?: 'sm' | 'md' | 'lg';
    className?: string;
}) {
    return (
        <span aria-hidden className={`ui-avatar ui-avatar-${size} ${className}`}>
            {initialsFromName(name) || '?'}
        </span>
    );
}

export function Person({
    name,
    meta,
    className = '',
}: {
    name: string;
    meta?: string;
    className?: string;
}) {
    return (
        <div className={`ui-person ${className}`}>
            <Avatar name={name} />
            <div className="ui-person-text min-w-0">
                <span className="ui-person-name truncate" title={name}>
                    {name}
                </span>
                {meta && (
                    <span className="ui-person-meta truncate" title={meta}>
                        {meta}
                    </span>
                )}
            </div>
        </div>
    );
}
