import { Bell } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';

export default function NotificationsPanel() {
    const [open, setOpen] = useState(false);
    const panelID = useId();
    const rootRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!open) {
            return;
        }

        function onPointerDown(event: MouseEvent) {
            if (!rootRef.current?.contains(event.target as Node)) {
                setOpen(false);
            }
        }

        function onKey(event: KeyboardEvent) {
            if (event.key === 'Escape') {
                setOpen(false);
            }
        }

        window.addEventListener('mousedown', onPointerDown);
        window.addEventListener('keydown', onKey);
        return () => {
            window.removeEventListener('mousedown', onPointerDown);
            window.removeEventListener('keydown', onKey);
        };
    }, [open]);

    return (
        <div className="relative" ref={rootRef}>
            <button
                aria-controls={panelID}
                aria-expanded={open}
                aria-label="Notifications"
                className="ui-btn ui-btn-secondary relative min-h-10 gap-2 px-3"
                onClick={() => setOpen((value) => !value)}
                type="button"
            >
                <Bell size={16} strokeWidth={1.75} aria-hidden />
                <span className="hidden sm:inline">Alerts</span>
                <span className="rounded-full bg-admin-accent-soft px-1.5 py-0.5 text-[0.65rem] font-bold text-admin-accent">
                    0
                </span>
            </button>

            {open && (
                <div
                    className="absolute right-0 top-[calc(100%+0.5rem)] z-[var(--z-dropdown)] w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-admin-border bg-admin-surface shadow-[var(--shadow-float)]"
                    id={panelID}
                    role="region"
                    aria-label="Notifications"
                >
                    <div className="flex items-center justify-between border-b border-admin-border px-4 py-3">
                        <h2 className="text-sm font-bold text-admin-ink">Notifications</h2>
                        <span className="text-xs font-medium text-admin-muted">Inbox</span>
                    </div>
                    <div className="px-4 py-8 text-center">
                        <p className="text-sm font-bold text-admin-ink">No notifications yet</p>
                        <p className="mt-1 text-sm text-admin-muted">
                            Alerts for your account will appear here.
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
}
