import { Link, router } from '@inertiajs/react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';

import AuthShell from '@/components/AuthShell';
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
        <AuthShell
            footer={
                <>
                    Don’t have an account?{' '}
                    <Link className="font-semibold text-admin-accent hover:text-admin-accent-2" href="/register">
                        Create one
                    </Link>
                </>
            }
            subtitle="Enter your credentials to open the operations workspace."
            title="Welcome back"
        >
            <form className="space-y-5" onSubmit={submit}>
                <label className="block text-sm font-medium text-admin-ink-soft">
                    Email
                    <input
                        autoComplete="email"
                        className="ui-input mt-1.5"
                        name="email"
                        onChange={(event) => setEmail(event.target.value)}
                        required
                        type="email"
                        value={email}
                    />
                    {emailError && <span className="mt-1 block text-sm text-admin-error">{emailError}</span>}
                </label>

                <label className="block text-sm font-medium text-admin-ink-soft">
                    Password
                    <input
                        autoComplete="current-password"
                        className="ui-input mt-1.5"
                        name="password"
                        onChange={(event) => setPassword(event.target.value)}
                        required
                        type="password"
                        value={password}
                    />
                    {passwordError && <span className="mt-1 block text-sm text-admin-error">{passwordError}</span>}
                </label>

                {mutation.isError && !emailError && !passwordError && (
                    <p role="alert" className="rounded-lg bg-admin-error-soft px-3 py-2 text-sm text-admin-error">
                        {mutation.error.message}
                    </p>
                )}

                <button className="ui-btn ui-btn-primary w-full" disabled={mutation.isPending} type="submit">
                    {mutation.isPending ? 'Logging in…' : 'Log in'}
                </button>
            </form>
        </AuthShell>
    );
}
