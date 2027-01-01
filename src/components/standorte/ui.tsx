'use client';

import type { ReactNode } from 'react';
import { useState } from 'react';

import HelpLink from '@/components/HelpLink';
import { Modal } from '@/components/Modal';
import { useLanguage } from '@/contexts/LanguageContext';
import { formatDate as formatClubDate, memberErrorKey } from '@/lib/clubMembers';
import type { DocsTopic } from '@/lib/docs';
import { UI_BTN_ICON, UI_BTN_PRIMARY, UI_BTN_SECONDARY, UI_INPUT } from '@/lib/uiClasses';

export type T = (key: string, params?: Record<string, string | number>) => string;

export const inputClass = UI_INPUT;
export const primaryButtonClass = UI_BTN_PRIMARY;
export const secondaryButtonClass = UI_BTN_SECONDARY;
export const iconButtonClass = UI_BTN_ICON;

/** Plain-language (translated) text for a failed API call; never the raw English server message. */
export function errorMessage(err: unknown, t: T): string {
    return t(memberErrorKey(err));
}

/** Same single date helper as everywhere (`formatDate` in `lib/clubMembers.ts`): string or Date, Europe/Berlin, UI language. */
export function formatDate(value: string | Date | null | undefined, language = 'de'): string {
    return formatClubDate(value, language);
}

export function SectionCard({ title, action, helpTopic, children }: { title: string; action?: ReactNode; /** Guide for this panel (docs portal); shown as a "?" next to the title. */ helpTopic?: DocsTopic; children: ReactNode }) {
    return (
        <section className="rounded-xl shadow-card bg-card p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-1">
                    <h2 className="text-base font-medium text-foreground">{title}</h2>
                    {helpTopic && <HelpLink topic={helpTopic} scope="panel" />}
                </div>
                {action}
            </div>
            {children}
        </section>
    );
}

export function EmptyState({ icon, text }: { icon: ReactNode; text: string }) {
    return (
        <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-border px-4 py-8 text-center">
            <span className="text-muted-foreground">{icon}</span>
            <p className="text-sm text-muted-foreground">{text}</p>
        </div>
    );
}

export type Tone = 'success' | 'warning' | 'destructive' | 'primary' | 'muted';

const toneClass: Record<Tone, string> = {
    success: 'bg-success-soft text-success',
    warning: 'bg-warning-soft text-warning',
    destructive: 'bg-destructive-soft text-destructive',
    primary: 'bg-primary-soft text-primary-soft-foreground',
    muted: 'bg-muted text-muted-foreground',
};

export function Chip({ tone, children }: { tone: Tone; children: ReactNode }) {
    return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${toneClass[tone]}`}>{children}</span>;
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
    return (
        <label className="block">
            <span className="mb-1 block text-xs font-medium text-muted-foreground">{label}</span>
            {children}
        </label>
    );
}

export function Toggle({ checked, onChange, label, disabled = false, describedBy }: { checked: boolean; onChange: (value: boolean) => void; label: string; disabled?: boolean; describedBy?: string }) {
    return (
        <button
            data-write
            type="button"
            role="switch"
            aria-checked={checked}
            aria-disabled={disabled || undefined}
            aria-describedby={describedBy}
            onClick={() => {
                if (!disabled) onChange(!checked);
            }}
            className={`group flex items-center gap-3 rounded-md text-sm text-foreground focus-visible:outline-none ${disabled ? 'cursor-not-allowed opacity-60' : ''}`}
        >
            <span className={`relative h-6 w-11 shrink-0 rounded-full border transition-colors group-focus-visible:ring-2 group-focus-visible:ring-primary group-focus-visible:ring-offset-2 group-focus-visible:ring-offset-background ${checked ? 'border-primary bg-primary' : 'border-muted-foreground/60 bg-muted dark:border-muted-foreground'}`}>
                <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-background shadow transition-all ${checked ? 'left-[22px]' : 'left-0.5'}`} />
            </span>
            {label}
        </button>
    );
}

/** Modal wrapping a form; the footer submit button targets the form via its id. */
export function FormModal({
    open,
    title,
    submitLabel,
    cancelLabel,
    canSubmit,
    onClose,
    onSubmit,
    children,
}: {
    open: boolean;
    title: string;
    submitLabel: string;
    cancelLabel: string;
    canSubmit: boolean;
    onClose: () => void;
    // Resolves to an error message, or null on success.
    onSubmit: () => Promise<string | null>;
    children: ReactNode;
}) {
    const [error, setError] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);

    function close() {
        setError(null);
        onClose();
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (!canSubmit || submitting) return;
        setSubmitting(true);
        setError(null);
        const result = await onSubmit();
        setSubmitting(false);
        if (result) setError(result);
        else close();
    }

    return (
        <Modal
            open={open}
            onClose={close}
            title={title}
            footer={
                <div className="flex justify-end gap-2">
                    <button type="button" onClick={close} className={secondaryButtonClass}>
                        {cancelLabel}
                    </button>
                    <button type="submit" form="standorte-form-modal" disabled={!canSubmit || submitting} className={primaryButtonClass}>
                        {submitLabel}
                    </button>
                </div>
            }
        >
            <form id="standorte-form-modal" onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
                {children}
                {error && <p className="text-sm text-destructive">{error}</p>}
            </form>
        </Modal>
    );
}

export function ConfirmModal({
    open,
    title,
    message,
    confirmLabel,
    cancelLabel,
    onClose,
    onConfirm,
}: {
    open: boolean;
    title: string;
    message: string;
    confirmLabel: string;
    cancelLabel: string;
    onClose: () => void;
    onConfirm: () => Promise<string | null>;
}) {
    const [error, setError] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);

    function close() {
        setError(null);
        onClose();
    }

    async function confirm() {
        setBusy(true);
        const result = await onConfirm();
        setBusy(false);
        if (result) setError(result);
        else close();
    }

    return (
        <Modal
            open={open}
            onClose={close}
            title={title}
            footer={
                <div className="flex justify-end gap-2">
                    <button type="button" onClick={close} className={secondaryButtonClass}>
                        {cancelLabel}
                    </button>
                    <button
                        data-write
                        type="button"
                        onClick={() => void confirm()}
                        disabled={busy}
                        className="rounded-lg bg-destructive-fill px-4 py-2 text-sm font-semibold text-destructive-foreground hover:opacity-90 disabled:opacity-50"
                    >
                        {confirmLabel}
                    </button>
                </div>
            }
        >
            <p className="text-sm text-foreground">{message}</p>
            {error && <p className="mt-2 text-sm text-destructive">{error}</p>}
        </Modal>
    );
}

/** Hook: wraps an API call so it resolves to a translated error message (or null) for FormModal/ConfirmModal. */
export function useRun(): (action: () => Promise<unknown>) => Promise<string | null> {
    const { t } = useLanguage();
    return async (action) => {
        try {
            await action();
            return null;
        } catch (err) {
            return errorMessage(err, t);
        }
    };
}
