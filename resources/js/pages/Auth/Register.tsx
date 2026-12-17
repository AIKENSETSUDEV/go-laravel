import { Link, router } from '@inertiajs/react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';

import AuthShell from '@/components/AuthShell';
import { AuthRequestError, register } from '@/lib/auth';

export default function Register() {
    const queryClient = useQueryClient();
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [passwordConfirmation, setPasswordConfirmation] = useState('');

    const mutation = useMutation({
        mutationFn: register,
        onSuccess: (user) => {
            queryClient.setQueryData(['auth', 'user'], user);
            router.visit('/dashboard');
        },
    });

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        mutation.mutate({
            name,
            email,
            password,
            password_confirmation: passwordConfirmation,
        });
    }

    function fieldError(field: string): string | undefined {
        return mutation.error instanceof AuthRequestError ? mutation.error.fieldErrors[field]?.[0] : undefined;
    }

    return (
        <AuthShell
            footer={
                <>
                    Already registered?{' '}
                    <Link className="font-semibold text-admin-accent hover:text-admin-accent-2" href="/login">
                        Log in
                    </Link>
                </>
            }
            subtitle="Create an account to access your dashboard and shared workspace."
            title="Create your account"
        >
            <form className="space-y-5" onSubmit={submit}>
                <label className="block text-sm font-medium text-admin-ink-soft">
                    Name
                    <input
                        autoComplete="name"
                        className="ui-input mt-1.5"
                        name="name"
                        onChange={(event) => setName(event.target.value)}
                        required
                        value={name}
                    />
                    {fieldError('name') && (
                        <span className="mt-1 block text-sm text-admin-error">{fieldError('name')}</span>
                    )}
                </label>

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
                    {fieldError('email') && (
                        <span className="mt-1 block text-sm text-admin-error">{fieldError('email')}</span>
                    )}
                </label>

                <label className="block text-sm font-medium text-admin-ink-soft">
                    Password
                    <input
                        autoComplete="new-password"
                        className="ui-input mt-1.5"
                        name="password"
                        onChange={(event) => setPassword(event.target.value)}
                        required
                        type="password"
                        value={password}
                    />
                    {fieldError('password') && (
                        <span className="mt-1 block text-sm text-admin-error">{fieldError('password')}</span>
                    )}
                </label>

                <label className="block text-sm font-medium text-admin-ink-soft">
                    Confirm password
                    <input
                        autoComplete="new-password"
                        className="ui-input mt-1.5"
                        name="password_confirmation"
                        onChange={(event) => setPasswordConfirmation(event.target.value)}
                        required
                        type="password"
                        value={passwordConfirmation}
                    />
                </label>

                {mutation.isError &&
                    !(
                        mutation.error instanceof AuthRequestError &&
                        Object.keys(mutation.error.fieldErrors).length > 0
                    ) && (
                        <p role="alert" className="rounded-lg bg-admin-error-soft px-3 py-2 text-sm text-admin-error">
                            {mutation.error.message}
                        </p>
                    )}

                <button className="ui-btn ui-btn-primary w-full" disabled={mutation.isPending} type="submit">
                    {mutation.isPending ? 'Creating account…' : 'Create account'}
                </button>
            </form>
        </AuthShell>
    );
}
