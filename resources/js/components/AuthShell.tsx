import { Link } from '@inertiajs/react';
import type { PropsWithChildren, ReactNode } from 'react';

interface AuthShellProps extends PropsWithChildren {
    title: string;
    subtitle: string;
    footer?: ReactNode;
}

export default function AuthShell({ title, subtitle, footer, children }: AuthShellProps) {
    return (
        <main className="auth-app ui-atmosphere grid min-h-screen lg:grid-cols-2">
            <aside className="relative hidden overflow-hidden ui-sidebar-glow px-10 py-12 text-admin-sidebar-ink lg:flex lg:flex-col lg:justify-between">
                <Link className="ui-mark inline-flex items-center gap-3" href="/">
                    <span className="flex size-11 items-center justify-center rounded-xl bg-admin-accent text-base font-bold text-admin-accent-ink shadow-[0_10px_30px_color-mix(in_oklab,var(--color-accent)_40%,transparent)]">
                        A
                    </span>
                    <span className="text-sm font-semibold tracking-tight">Atlas Console</span>
                </Link>
                <div className="ui-fade-up max-w-md space-y-5">
                    <p className="text-sm font-medium text-admin-amber">Operations workspace</p>
                    <h1 className="text-4xl leading-tight text-admin-sidebar-ink">Run your organization with clarity and control.</h1>
                    <p className="text-base text-admin-sidebar-muted">
                        Authenticate to manage users, roles, and system identity from one polished console.
                    </p>
                </div>
                <div className="pointer-events-none absolute -right-16 bottom-10 size-72 rounded-full bg-admin-accent/20 blur-3xl" />
                <div className="pointer-events-none absolute -left-10 top-24 size-56 rounded-full bg-admin-amber/15 blur-3xl" />
            </aside>

            <section className="flex items-center justify-center px-6 py-12 sm:px-10">
                <div className="ui-fade-up w-full max-w-md">
                    <Link className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-admin-ink-soft transition-colors hover:text-admin-accent lg:hidden" href="/">
                        <span className="flex size-8 items-center justify-center rounded-lg bg-admin-accent text-xs font-bold text-admin-accent-ink">
                            A
                        </span>
                        Atlas Console
                    </Link>
                    <div className="ui-panel p-8 sm:p-9">
                        <h1 className="text-3xl text-admin-ink">{title}</h1>
                        <p className="mt-2 text-sm text-admin-ink-soft">{subtitle}</p>
                        <div className="mt-8">{children}</div>
                        {footer && <div className="mt-7 border-t border-admin-border pt-6 text-center text-sm text-admin-muted">{footer}</div>}
                    </div>
                </div>
            </section>
        </main>
    );
}
