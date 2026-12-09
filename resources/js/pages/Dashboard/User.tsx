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
        <main className="flex min-h-screen items-center justify-center bg-slate-50 px-6 py-12 text-slate-900">
            <section className="w-full max-w-xl rounded-3xl border border-slate-200 bg-white p-8 shadow-sm sm:p-10">
                <p className="text-sm font-semibold text-indigo-600">Your workspace</p>
                <h1 className="mt-3 text-3xl font-semibold tracking-tight">Welcome, {user.name}</h1>
                <p className="mt-3 text-slate-600">
                    You are signed in as {user.email}. Contact a superadmin if you need additional access.
                </p>
                <button
                    className="mt-8 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white disabled:opacity-60"
                    disabled={mutation.isPending}
                    onClick={() => mutation.mutate()}
                    type="button"
                >
                    {mutation.isPending ? 'Logging out…' : 'Log out'}
                </button>
                {mutation.isError && (
                    <p className="mt-4 text-sm text-red-600" role="alert">
                        {mutation.error.message}
                    </p>
                )}
            </section>
        </main>
    );
}
