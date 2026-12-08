import { Link, router } from '@inertiajs/react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';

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
        <main className="flex min-h-screen items-center justify-center bg-gray-50 px-6 py-12 text-gray-900">
            <section className="w-full max-w-md rounded-2xl bg-white p-8 shadow-sm ring-1 ring-gray-200">
                <Link href="/" className="text-sm font-medium text-indigo-600 hover:text-indigo-700">
                    Back home
                </Link>
                <h1 className="mt-6 text-2xl font-semibold tracking-tight">Create your account</h1>
                <p className="mt-2 text-sm text-gray-600">Register to access your dashboard.</p>

                <form className="mt-8 space-y-5" onSubmit={submit}>
                    <label className="block text-sm font-medium">
                        Name
                        <input
                            autoComplete="name"
                            className="mt-1.5 w-full rounded-lg border border-gray-300 px-3 py-2.5 font-normal outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                            name="name"
                            onChange={(event) => setName(event.target.value)}
                            required
                            value={name}
                        />
                        {fieldError('name') && (
                            <span className="mt-1 block text-sm text-red-600">{fieldError('name')}</span>
                        )}
                    </label>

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
                        {fieldError('email') && (
                            <span className="mt-1 block text-sm text-red-600">{fieldError('email')}</span>
                        )}
                    </label>

                    <label className="block text-sm font-medium">
                        Password
                        <input
                            autoComplete="new-password"
                            className="mt-1.5 w-full rounded-lg border border-gray-300 px-3 py-2.5 font-normal outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                            name="password"
                            onChange={(event) => setPassword(event.target.value)}
                            required
                            type="password"
                            value={password}
                        />
                        {fieldError('password') && (
                            <span className="mt-1 block text-sm text-red-600">{fieldError('password')}</span>
                        )}
                    </label>

                    <label className="block text-sm font-medium">
                        Confirm password
                        <input
                            autoComplete="new-password"
                            className="mt-1.5 w-full rounded-lg border border-gray-300 px-3 py-2.5 font-normal outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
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
                            <p role="alert" className="text-sm text-red-600">
                                {mutation.error.message}
                            </p>
                        )}

                    <button
                        className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                        disabled={mutation.isPending}
                        type="submit"
                    >
                        {mutation.isPending ? 'Creating account…' : 'Create account'}
                    </button>
                </form>

                <p className="mt-6 text-center text-sm text-gray-600">
                    Already registered?{' '}
                    <Link href="/login" className="font-medium text-indigo-600 hover:text-indigo-700">
                        Log in
                    </Link>
                </p>
            </section>
        </main>
    );
}
