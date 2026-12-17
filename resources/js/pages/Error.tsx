interface Props {
    error: {
        status: number;
        message: string;
    };
}

export default function Error({ error }: Props) {
    return (
        <main className="welcome-app ui-atmosphere flex min-h-screen items-center justify-center px-6 text-admin-ink">
            <div className="ui-fade-up ui-panel flex max-w-lg items-center gap-5 px-6 py-5">
                <span className="rounded-xl bg-admin-accent-soft px-3 py-2 text-lg font-semibold text-admin-accent">
                    {error.status}
                </span>
                <p className="text-sm text-admin-ink-soft">{error.message}</p>
            </div>
        </main>
    );
}
