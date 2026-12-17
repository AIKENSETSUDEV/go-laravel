import { router } from '@inertiajs/react';
import { useMutation } from '@tanstack/react-query';

import { logout } from '@/lib/auth';

interface Props {
    user: {
        id: number;
        name: string;
        email: string;
    };
}

export default function UserDashboard({ user }: Props) {
    const mutation = useMutation({
        mutationFn: logout,
        onSuccess: () => router.visit('/'),
    });

    return (
        <main className="auth-app ui-atmosphere flex min-h-screen items-center justify-center px-6 py-12 text-admin-ink">
            <section className="ui-fade-up ui-panel w-full max-w-xl p-8 sm:p-10">
                <span className="ui-chip">Your workspace</span>
                <h1 className="mt-4 text-3xl text-admin-ink sm:text-4xl">Welcome, {user.name}</h1>
                <p className="mt-3 text-admin-ink-soft">
                    You are signed in as {user.email}. Contact a superadmin if you need additional access.
                </p>
                <button
                    className="ui-btn ui-btn-primary mt-8"
                    disabled={mutation.isPending}
                    onClick={() => mutation.mutate()}
                    type="button"
                >
                    {mutation.isPending ? 'Logging out…' : 'Log out'}
                </button>
                {mutation.isError && (
                    <p className="mt-4 rounded-lg bg-admin-error-soft px-3 py-2 text-sm text-admin-error" role="alert">
                        {mutation.error.message}
                    </p>
                )}
            </section>
        </main>
    );
}
