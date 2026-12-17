import { Link } from '@inertiajs/react';

interface Props {
    laravelVersion: string;
}

export default function Welcome({ laravelVersion }: Props) {
    return (
        <main className="welcome-app relative min-h-screen overflow-hidden ui-atmosphere text-admin-ink">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_55%_at_70%_20%,color-mix(in_oklab,var(--color-accent)_22%,transparent),transparent_60%)]" />
            <div className="pointer-events-none absolute -left-24 bottom-0 size-[28rem] rounded-full bg-admin-amber/15 blur-3xl" />

            <div className="relative mx-auto flex min-h-screen max-w-6xl flex-col px-6 py-8 sm:px-10 lg:px-12">
                <header className="flex items-center justify-between gap-4">
                    <div className="ui-mark flex items-center gap-3">
                        <span className="flex size-11 items-center justify-center rounded-xl bg-admin-accent text-sm font-bold text-admin-accent-ink shadow-[0_12px_28px_color-mix(in_oklab,var(--color-accent)_40%,transparent)]">
                            A
                        </span>
                        <div>
                            <p className="text-sm font-semibold tracking-tight">Atlas Console</p>
                            <p className="text-xs text-admin-muted">Laravel for Go {laravelVersion}</p>
                        </div>
                    </div>
                    <Link className="ui-btn ui-btn-secondary hidden sm:inline-flex" href="/login">
                        Log in
                    </Link>
                </header>

                <section className="ui-fade-up flex flex-1 flex-col justify-center gap-10 py-16 lg:max-w-3xl">
                    <div className="space-y-5">
                        <span className="ui-chip">Modern operations console</span>
                        <h1 className="text-4xl leading-[1.08] text-admin-ink sm:text-5xl lg:text-[3.4rem]">
                            Atlas Console
                        </h1>
                        <p className="max-w-xl text-base text-admin-ink-soft sm:text-lg">
                            A focused workspace for authentication, users, roles, and system identity—designed for
                            clarity at every decision.
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                        <Link className="ui-btn ui-btn-primary px-6" href="/login">
                            Enter workspace
                        </Link>
                        <Link className="ui-btn ui-btn-secondary px-6" href="/register">
                            Create account
                        </Link>
                    </div>
                </section>

                <footer className="ui-fade-up-delay pb-2 text-sm text-admin-muted">
                    Built for teams that need crisp control without visual noise.
                </footer>
            </div>
        </main>
    );
}
