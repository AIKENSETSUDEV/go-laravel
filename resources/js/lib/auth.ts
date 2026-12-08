export interface AuthenticatedUser {
    id: number;
    name: string;
    email: string;
}

export interface RegisterCredentials {
    name: string;
    email: string;
    password: string;
    password_confirmation: string;
}

export interface LoginCredentials {
    email: string;
    password: string;
}

export class AuthRequestError extends Error {
    constructor(
        message: string,
        readonly fieldErrors: Record<string, string[]>,
    ) {
        super(message);
        this.name = 'AuthRequestError';
    }
}

export async function register(credentials: RegisterCredentials): Promise<AuthenticatedUser> {
    return userFromResponse(await post('/api/auth/register', credentials));
}

export async function login(credentials: LoginCredentials): Promise<AuthenticatedUser> {
    return userFromResponse(await post('/api/auth/login', credentials));
}

export async function logout(): Promise<void> {
    await post('/api/auth/logout');
}

function csrfToken(): string | undefined {
    const cookie = document.cookie.split('; ').find((value) => value.startsWith('XSRF-TOKEN='));
    return cookie ? decodeURIComponent(cookie.slice('XSRF-TOKEN='.length)) : undefined;
}

async function post(path: string, payload?: object): Promise<unknown> {
    const token = csrfToken();
    const response = await fetch(path, {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
            ...(token ? { 'X-CSRF-TOKEN': token } : {}),
        },
        ...(payload ? { body: JSON.stringify(payload) } : {}),
    });

    let body: unknown;
    try {
        body = await response.json();
    } catch {
        throw new Error('The server returned an unreadable response.');
    }

    if (!response.ok) {
        const message =
            isRecord(body) && typeof body.message === 'string'
                ? body.message
                : `The request failed with status ${response.status}.`;
        throw new AuthRequestError(message, fieldErrorsFrom(body));
    }

    return body;
}

function userFromResponse(body: unknown): AuthenticatedUser {
    if (
        !isRecord(body) ||
        !isRecord(body.user) ||
        typeof body.user.id !== 'number' ||
        typeof body.user.name !== 'string' ||
        typeof body.user.email !== 'string'
    ) {
        throw new Error('The server returned an invalid user response.');
    }

    return {
        id: body.user.id,
        name: body.user.name,
        email: body.user.email,
    };
}

function fieldErrorsFrom(body: unknown): Record<string, string[]> {
    if (!isRecord(body) || !isRecord(body.errors)) {
        return {};
    }

    const errors: Record<string, string[]> = {};
    for (const [field, messages] of Object.entries(body.errors)) {
        if (Array.isArray(messages) && messages.every((message) => typeof message === 'string')) {
            errors[field] = messages;
        }
    }

    return errors;
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}
