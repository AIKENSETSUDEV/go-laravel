import { Link } from '@inertiajs/react';

interface Props {
    laravelVersion: string;
}

export default function Welcome({ laravelVersion }: Props) {
    return (
        <main className="flex min-h-screen items-center justify-center bg-gray-50 px-6 text-gray-900">
            <section className="w-full max-w-lg rounded-2xl bg-white p-8 shadow-sm ring-1 ring-gray-200">
                <p className="text-sm font-medium text-indigo-600">Laravel for Go {laravelVersion}</p>
                <h1 className="mt-3 text-3xl font-semibold tracking-tight">Welcome</h1>
                <p className="mt-3 text-gray-600">Sign in or create an account to continue to your dashboard.</p>
                <div className="mt-8 flex gap-3">
                    <Link
                        href="/login"
                        className="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
                    >
                        Log in
                    </Link>
                    <Link
                        href="/register"
                        className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium hover:bg-gray-50"
                    >
                        Create account
                    </Link>
                </div>
            </section>
        </main>
    );
}
