import { createContext, useCallback, useContext, useEffect, useRef, useState, type PropsWithChildren } from 'react';
import { usePage } from '@inertiajs/react';
import type { UseFormSubmitOptions } from '@inertiajs/core';

import { ConfirmProvider } from '@/components/ConfirmDialog';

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
            ? 'border-admin-error/25 bg-admin-surface text-admin-error'
            : 'border-admin-success/25 bg-admin-surface text-admin-success';

    return (
        <FeedbackContext.Provider value={{ notify }}>
            <ConfirmProvider>
            {children}
            {notice && (
                <div
                    className={`ui-fade-up fixed right-4 top-4 z-[500] flex w-[min(26rem,calc(100%_-_2rem))] items-start gap-3 rounded-xl border px-4 py-3 shadow-[var(--shadow-float)] ${toneClasses}`}
                    role={notice.tone === 'error' ? 'alert' : 'status'}
                    aria-live={notice.tone === 'error' ? 'assertive' : 'polite'}
                >
                    <span
                        className={`mt-0.5 size-2.5 shrink-0 rounded-full ${
                            notice.tone === 'error' ? 'bg-admin-error' : 'bg-admin-success'
                        }`}
                    />
                    <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-admin-muted">
                            {notice.tone === 'error' ? 'Error' : 'Saved'}
                        </p>
                        <p className="mt-0.5 text-sm font-medium text-admin-ink">{notice.message}</p>
                    </div>
                    <button
                        aria-label="Dismiss notification"
                        className="ui-btn ui-btn-ghost size-10 min-h-10 shrink-0 px-0 text-lg leading-5"
                        onClick={() => setNotice(null)}
                        type="button"
                    >
                        ×
                    </button>
                </div>
            )}
            </ConfirmProvider>
        </FeedbackContext.Provider>
    );
}
