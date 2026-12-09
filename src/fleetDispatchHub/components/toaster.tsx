import * as React from "react";
import { createContext, useContext, useState, useCallback, type PropsWithChildren } from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";

type ToastKind = "success" | "error" | "info";
interface Toast {
    id: string;
    title: string;
    description?: string;
    kind: ToastKind;
}

interface ToastCtx {
    show: (t: Omit<Toast, "id">) => void;
}

const Ctx = createContext<ToastCtx | null>(null);

export function ToastProvider({ children }: PropsWithChildren): JSX.Element {
    const [toasts, setToasts] = useState<Toast[]>([]);

    const show = useCallback((t: Omit<Toast, "id">) => {
        const id = Math.random().toString(36).slice(2);
        setToasts((prev) => [...prev, { ...t, id }]);
        setTimeout(() => setToasts((prev) => prev.filter((x) => x.id !== id)), 4500);
    }, []);

    return (
        <Ctx.Provider value={{ show }}>
            {children}
            <div
                aria-live="polite"
                className="fixed bottom-4 right-4 z-[100] flex w-[320px] max-w-[calc(100vw-2rem)] flex-col gap-2"
            >
                {toasts.map((t) => (
                    <div
                        key={t.id}
                        className="bg-card border rounded-lg shadow-lg p-3 flex gap-3 items-start"
                    >
                        <div className="mt-0.5">
                            {t.kind === "success" && <CheckCircle2 className="size-5 text-emerald-500" />}
                            {t.kind === "error" && <AlertCircle className="size-5 text-destructive" />}
                            {t.kind === "info" && <Info className="size-5 text-accent" />}
                        </div>
                        <div className="flex-1 min-w-0">
                            <div className="text-sm font-semibold">{t.title}</div>
                            {t.description && <div className="text-xs text-muted-foreground mt-0.5">{t.description}</div>}
                        </div>
                        <button
                            onClick={() => setToasts((prev) => prev.filter((x) => x.id !== t.id))}
                            className="text-muted-foreground hover:text-foreground"
                            aria-label="Dismiss"
                        >
                            <X className="size-4" />
                        </button>
                    </div>
                ))}
            </div>
        </Ctx.Provider>
    );
}

export function Toaster(): JSX.Element | undefined {
    return undefined;
}

export function useToast(): { toast: ToastCtx["show"] } {
    const ctx = useContext(Ctx);
    if (!ctx) {
        throw new Error("Toast provider is not available.");
    }
    return { toast: ctx.show };
}
