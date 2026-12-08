import { Link, router } from '@inertiajs/react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';

import { AuthRequestError, login } from '@/lib/auth';

export default function Login() {
    const queryClient = useQueryClient();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const mutation = useMutation({
        mutationFn: login,
        onSuccess: (user) => {
            queryClient.setQueryData(['auth', 'user'], user);
            router.visit('/dashboard');
        },
    });

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        mutation.mutate({ email, password });
    }

    const emailError = mutation.error instanceof AuthRequestError ? mutation.error.fieldErrors.email?.[0] : undefined;
    const passwordError =
        mutation.error instanceof AuthRequestError ? mutation.error.fieldErrors.password?.[0] : undefined;

    return (
        <main className="flex min-h-screen items-center justify-center bg-gray-50 px-6 py-12 text-gray-900">
            <section className="w-full max-w-md rounded-2xl bg-white p-8 shadow-sm ring-1 ring-gray-200">
                <Link href="/" className="text-sm font-medium text-indigo-600 hover:text-indigo-700">
                    Back home
                </Link>
                <h1 className="mt-6 text-2xl font-semibold tracking-tight">Log in</h1>
                <p className="mt-2 text-sm text-gray-600">Enter your account details to continue.</p>

                <form className="mt-8 space-y-5" onSubmit={submit}>
                    <label className="block text-sm font-medium">
                        Email
                        <input
                            autoComplete="email"
                            className="mt-1.5 w-full rounded-lg border border-gray-300 px-3 py-2.5 font-normal outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                            name="email"
                            onChange={(event) => setEmail(event.target.value)}
                            required
                            type="email"
                            value={email}
                        />
                        {emailError && <span className="mt-1 block text-sm text-red-600">{emailError}</span>}
                    </label>

                    <label className="block text-sm font-medium">
                        Password
                        <input
                            autoComplete="current-password"
                            className="mt-1.5 w-full rounded-lg border border-gray-300 px-3 py-2.5 font-normal outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                            name="password"
                            onChange={(event) => setPassword(event.target.value)}
                            required
                            type="password"
                            value={password}
                        />
                        {passwordError && <span className="mt-1 block text-sm text-red-600">{passwordError}</span>}
                    </label>

                    {mutation.isError && !emailError && !passwordError && (
                        <p role="alert" className="text-sm text-red-600">
                            {mutation.error.message}
                        </p>
                    )}

                    <button
                        className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                        disabled={mutation.isPending}
                        type="submit"
                    >
                        {mutation.isPending ? 'Logging in…' : 'Log in'}
                    </button>
                </form>

                <p className="mt-6 text-center text-sm text-gray-600">
                    Don’t have an account?{' '}
                    <Link href="/register" className="font-medium text-indigo-600 hover:text-indigo-700">
                        Create one
                    </Link>
                </p>
            </section>
        </main>
    );
}
