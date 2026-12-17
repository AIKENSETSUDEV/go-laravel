import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useId,
    useRef,
    useState,
    type PropsWithChildren,
} from 'react';
import { AlertTriangle } from 'lucide-react';

export type ConfirmTone = 'danger' | 'primary' | 'neutral';

export interface ConfirmOptions {
    title: string;
    description?: string;
    confirmLabel?: string;
    cancelLabel?: string;
    tone?: ConfirmTone;
}

interface ConfirmContextValue {
    confirm: (options: ConfirmOptions) => Promise<boolean>;
}

interface PendingConfirm extends ConfirmOptions {
    resolve: (value: boolean) => void;
}

const ConfirmContext = createContext<ConfirmContextValue | null>(null);

export function useConfirm() {
    const context = useContext(ConfirmContext);
    if (!context) {
        throw new Error('useConfirm must be used inside ConfirmProvider');
    }
    return context.confirm;
}

export function ConfirmProvider({ children }: PropsWithChildren) {
    const [pending, setPending] = useState<PendingConfirm | null>(null);
    const titleId = useId();
    const descriptionId = useId();
    const confirmRef = useRef<HTMLButtonElement>(null);

    const confirm = useCallback((options: ConfirmOptions) => {
        return new Promise<boolean>((resolve) => {
            setPending({ ...options, resolve });
        });
    }, []);

    function close(result: boolean) {
        if (!pending) {
            return;
        }
        pending.resolve(result);
        setPending(null);
    }

    useEffect(() => {
        if (!pending) {
            return;
        }

        const previous = document.activeElement as HTMLElement | null;
        confirmRef.current?.focus();
        const resolve = pending.resolve;

        function onKeyDown(event: KeyboardEvent) {
            if (event.key === 'Escape') {
                event.preventDefault();
                resolve(false);
                setPending(null);
            }
        }

        document.addEventListener('keydown', onKeyDown);
        return () => {
            document.removeEventListener('keydown', onKeyDown);
            previous?.focus?.();
        };
    }, [pending]);

    const tone = pending?.tone ?? 'danger';
    const confirmClass =
        tone === 'danger'
            ? 'ui-btn ui-btn-danger-solid'
            : tone === 'primary'
              ? 'ui-btn ui-btn-primary'
              : 'ui-btn ui-btn-secondary';

    return (
        <ConfirmContext.Provider value={{ confirm }}>
            {children}
            {pending && (
                <div className="confirm-overlay" role="presentation">
                    <button
                        aria-label="Dismiss dialog"
                        className="confirm-backdrop"
                        onClick={() => close(false)}
                        type="button"
                    />
                    <div
                        aria-describedby={pending.description ? descriptionId : undefined}
                        aria-labelledby={titleId}
                        aria-modal="true"
                        className="confirm-dialog"
                        role="alertdialog"
                    >
                        <div className={`confirm-icon confirm-icon-${tone}`} aria-hidden>
                            <AlertTriangle size={22} strokeWidth={1.75} />
                        </div>
                        <div className="min-w-0 flex-1">
                            <h2 className="confirm-title" id={titleId}>
                                {pending.title}
                            </h2>
                            {pending.description && (
                                <p className="confirm-description" id={descriptionId}>
                                    {pending.description}
                                </p>
                            )}
                            <div className="confirm-actions">
                                <button
                                    className="ui-btn ui-btn-secondary"
                                    onClick={() => close(false)}
                                    type="button"
                                >
                                    {pending.cancelLabel ?? 'Cancel'}
                                </button>
                                <button
                                    className={confirmClass}
                                    onClick={() => close(true)}
                                    ref={confirmRef}
                                    type="button"
                                >
                                    {pending.confirmLabel ?? 'Confirm'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </ConfirmContext.Provider>
    );
}
