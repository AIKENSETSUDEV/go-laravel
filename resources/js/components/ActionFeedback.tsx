import { createContext, useCallback, useContext, useEffect, useRef, useState, type PropsWithChildren } from 'react';
import { usePage } from '@inertiajs/react';
import type { UseFormSubmitOptions } from '@inertiajs/core';

type Tone = 'success' | 'error';

interface Notice {
    id: number;
    tone: Tone;
    message: string;
}

interface FeedbackContextValue {
    notify: (tone: Tone, message: string) => void;
}

interface SharedProps {
    [key: string]: unknown;
    errors: Record<string, unknown>;
}

const FeedbackContext = createContext<FeedbackContextValue | null>(null);

function firstError(errors: Record<string, unknown> | undefined): string | undefined {
    if (!errors) {
        return undefined;
    }

    for (const value of Object.values(errors)) {
        if (typeof value === 'string' && value.trim()) {
            return value;
        }
        if (Array.isArray(value)) {
            const message = value.find((item): item is string => typeof item === 'string' && item.trim() !== '');
            if (message) {
                return message;
            }
        }
    }

    return undefined;
}

export function useActionFeedback() {
    const feedback = useContext(FeedbackContext);
    if (!feedback) {
        throw new Error('useActionFeedback must be used inside ActionFeedbackProvider');
    }

    return feedback;
}

export function actionFailureOptions(
    notify: FeedbackContextValue['notify'],
    failureMessage: string,
): Pick<UseFormSubmitOptions, 'onError' | 'onHttpException' | 'onNetworkError'> {
    return {
        onError: (errors) => {
            notify('error', firstError(errors) ?? failureMessage);
        },
        onHttpException: () => {
            notify('error', failureMessage);
            return false;
        },
        onNetworkError: () => {
            notify('error', 'Connection failed. Check your connection and try again.');
            return false;
        },
    };
}

export default function ActionFeedbackProvider({ children }: PropsWithChildren) {
    const { flash, props } = usePage<SharedProps>();
    const [notice, setNotice] = useState<Notice | null>(null);
    const nextID = useRef(0);

    const notify = useCallback((tone: Tone, message: string) => {
        nextID.current += 1;
        setNotice({ id: nextID.current, tone, message });
    }, []);

    const successMessage = typeof flash.toast === 'string' ? flash.toast : undefined;
    const errorMessage = typeof flash.toastError === 'string' ? flash.toastError : undefined;
    const validationMessage = firstError(props.errors);

    useEffect(() => {
        if (errorMessage) {
            notify('error', errorMessage);
        } else if (successMessage) {
            notify('success', successMessage);
        } else if (validationMessage) {
            notify('error', validationMessage);
        }
    }, [errorMessage, notify, successMessage, validationMessage]);

    useEffect(() => {
        if (!notice) {
            return;
        }

        const timeout = window.setTimeout(() => setNotice(null), notice.tone === 'success' ? 5000 : 8000);
        return () => window.clearTimeout(timeout);
    }, [notice]);

    const toneClasses =
        notice?.tone === 'error'
            ? 'border-red-200 bg-white text-red-900 shadow-red-950/10'
            : 'border-emerald-200 bg-white text-emerald-900 shadow-emerald-950/10';

    return (
        <FeedbackContext.Provider value={{ notify }}>
            {children}
            {notice && (
                <div
                    className={`fixed right-4 top-4 z-[100] flex w-[min(26rem,calc(100vw-2rem))] items-start gap-3 rounded-xl border px-4 py-3 shadow-xl ${toneClasses}`}
                    role={notice.tone === 'error' ? 'alert' : 'status'}
                    aria-live={notice.tone === 'error' ? 'assertive' : 'polite'}
                >
                    <span
                        aria-hidden="true"
                        className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                            notice.tone === 'error' ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'
                        }`}
                    >
                        {notice.tone === 'error' ? '!' : '✓'}
                    </span>
                    <p className="flex-1 text-sm font-medium">{notice.message}</p>
                    <button
                        aria-label="Dismiss notification"
                        className="rounded px-1 text-lg leading-5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                        onClick={() => setNotice(null)}
                        type="button"
                    >
                        ×
                    </button>
                </div>
            )}
        </FeedbackContext.Provider>
    );
}
