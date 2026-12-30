'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Cloud, Globe, Link2, MessageCircle, Pencil, Plus, Share2, ShoppingBag, Trash2, Video } from 'lucide-react';
import type { ComponentType } from 'react';

import { ApiError, apiFetch } from '@/lib/api-client';
import { mapApiError } from '@/lib/mapApiError';
import { isSafeLinkUrl, linkDisplayHost } from '@/lib/safeLinkUrl';
import { LOCATION_VISIBILITIES, type LocationVisibility } from '@/lib/locationVisibility';
import { useLanguage } from '@/contexts/LanguageContext';
import LoadError from '@/components/LoadError';
import LoadingText from '@/components/LoadingText';
import { useConfirm } from '@/components/useConfirm';
import { EmptyState, Field, FormModal, SectionCard, iconButtonClass, inputClass, secondaryButtonClass } from '@/components/standorte/ui';

export const CLUB_LINK_CATEGORIES = ['cloud', 'social', 'website', 'chat', 'shop', 'video', 'other'] as const;
export type ClubLinkCategory = (typeof CLUB_LINK_CATEGORIES)[number];

export interface ClubLink {
    id: string;
    title: string;
    url: string;
    category: ClubLinkCategory;
    sortOrder: number;
    /** Only delivered by the server to people with `club_info:write`. */
    visibility?: LocationVisibility;
}

// Neutral symbols only, no brand logos.
const CATEGORY_ICONS: Record<ClubLinkCategory, ComponentType<{ className?: string }>> = {
    cloud: Cloud,
    social: Share2,
    website: Globe,
    chat: MessageCircle,
    shop: ShoppingBag,
    video: Video,
    other: Link2,
};

function categoryOf(value: string): ClubLinkCategory {
    return (CLUB_LINK_CATEGORIES as readonly string[]).includes(value) ? (value as ClubLinkCategory) : 'other';
}

function linkErrorText(err: unknown, t: (key: string, params?: Record<string, string | number>) => string): string {
    if (err instanceof ApiError && err.status === 422) return t('clubLinks.err.invalid');
    return mapApiError(err, t, { link_limit_reached: 'clubLinks.err.limit' });
}

function LinkFormDialog({ clubId, link, onClose, onSaved }: { clubId: string; link: ClubLink | null; onClose: () => void; onSaved: () => Promise<void> }) {
    const { t } = useLanguage();
    const [title, setTitle] = useState(link?.title ?? '');
    const [url, setUrl] = useState(link?.url ?? '');
    const [category, setCategory] = useState<ClubLinkCategory>(link ? categoryOf(link.category) : 'other');
    const [visibility, setVisibility] = useState<LocationVisibility>(link?.visibility ?? 'mitglied');

    return (
        <FormModal
            open
            title={link ? t('clubLinks.edit.title') : t('clubLinks.new.title')}
            submitLabel={t('clubLinks.save')}
            cancelLabel={t('clubLinks.cancel')}
            canSubmit={!!title.trim() && !!url.trim()}
            onClose={onClose}
            onSubmit={async () => {
                try {
                    await apiFetch(link ? `/clubs/${encodeURIComponent(clubId)}/links/${encodeURIComponent(link.id)}` : `/clubs/${encodeURIComponent(clubId)}/links`, {
                        method: link ? 'PATCH' : 'POST',
                        body: { title: title.trim(), url: url.trim(), category, visibility },
                    });
                    await onSaved();
                    return null;
                } catch (err) {
                    return linkErrorText(err, t);
                }
            }}
        >
            <Field label={t('clubLinks.field.title')}>
                <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} required maxLength={80} autoFocus className={inputClass} />
            </Field>
            <Field label={t('clubLinks.field.url')}>
                <input type="text" inputMode="url" value={url} onChange={(e) => setUrl(e.target.value)} required placeholder={t('clubLinks.field.url.hint')} autoComplete="off" className={inputClass} />
            </Field>
            <Field label={t('clubLinks.field.category')}>
                <select value={category} onChange={(e) => setCategory(e.target.value as ClubLinkCategory)} className={inputClass}>
                    {CLUB_LINK_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                            {t(`clubLinks.category.${c}`)}
                        </option>
                    ))}
                </select>
            </Field>
            <Field label={t('clubLinks.field.visibility')}>
                <select value={visibility} onChange={(e) => setVisibility(e.target.value as LocationVisibility)} className={inputClass}>
                    {LOCATION_VISIBILITIES.map((v) => (
                        <option key={v} value={v}>
                            {t(`clubLinks.visibility.${v}`)}
                        </option>
                    ))}
                </select>
                <span className="mt-1 block text-xs font-normal text-muted-foreground">{t('clubLinks.visibility.hint')}</span>
            </Field>
        </FormModal>
    );
}

function LinkLabel({ link }: { link: ClubLink }) {
    const Icon = CATEGORY_ICONS[categoryOf(link.category)];
    const host = linkDisplayHost(link.url);
    return (
        <>
            <Icon className="h-5 w-5 shrink-0 text-primary-text" />
            <span className="min-w-0">
                <span className="block truncate text-sm font-medium text-foreground">{link.title}</span>
                {host && <span className="block truncate text-xs text-muted-foreground">{host}</span>}
            </span>
        </>
    );
}

/**
 * Club-wide links (cloud, social media, website ...) on /verein, tab "Vereinsinfo". Everyone the server lets see a link gets it;
 * people with `club_info:write` can add, edit, delete and reorder. Hidden entirely for readers when there is nothing to show.
 */
export default function ClubLinksCard({ clubId, canWrite }: { clubId: string; canWrite: boolean }) {
    const { t } = useLanguage();
    const { confirm, dialog } = useConfirm();
    // Data is tied to the club it was fetched for; a switch shows the loading state instead of the old club's links.
    const [state, setState] = useState<{ clubId: string; links: ClubLink[] } | null>(null);
    const [failedFor, setFailedFor] = useState<string | null>(null);
    const [actionError, setActionError] = useState<string | null>(null);
    // undefined = closed, null = create, link = edit
    const [editing, setEditing] = useState<ClubLink | null | undefined>(undefined);
    const [busy, setBusy] = useState(false);
    const requestId = useRef(0);

    const load = useCallback(async () => {
        const id = ++requestId.current;
        try {
            const res = await apiFetch<{ data: ClubLink[] }>(`/clubs/${encodeURIComponent(clubId)}/links`);
            if (id !== requestId.current) return;
            setState({ clubId, links: res.data });
            setFailedFor(null);
        } catch {
            if (id === requestId.current) setFailedFor(clubId);
        }
    }, [clubId]);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        void load();
        const ref = requestId;
        return () => {
            ref.current++;
        };
    }, [load]);

    const links = state && state.clubId === clubId ? state.links : null;

    async function remove(link: ClubLink) {
        const ok = await confirm({ title: t('clubLinks.delete'), body: t('clubLinks.delete.confirm', { title: link.title }), confirmLabel: t('clubLinks.delete'), danger: true, cancelLabel: t('clubLinks.cancel') });
        if (!ok) return;
        setBusy(true);
        setActionError(null);
        try {
            await apiFetch(`/clubs/${encodeURIComponent(clubId)}/links/${encodeURIComponent(link.id)}`, { method: 'DELETE' });
            await load();
        } catch (err) {
            setActionError(linkErrorText(err, t));
        } finally {
            setBusy(false);
        }
    }

    async function move(index: number, delta: -1 | 1) {
        if (!links) return;
        const target = index + delta;
        if (target < 0 || target >= links.length) return;
        const next = [...links];
        [next[index], next[target]] = [next[target], next[index]];
        setBusy(true);
        setActionError(null);
        setState({ clubId, links: next });
        try {
            await apiFetch(`/clubs/${encodeURIComponent(clubId)}/links/order`, { method: 'PUT', body: { ids: next.map((l) => l.id) } });
        } catch (err) {
            setActionError(err instanceof ApiError && err.status === 422 ? t('clubLinks.err.reorder') : linkErrorText(err, t));
            await load();
        } finally {
            setBusy(false);
        }
    }

    // Nothing to show to a reader: no empty card.
    if (!canWrite && failedFor !== clubId && links !== null && links.length === 0) return null;

    return (
        <SectionCard
            title={t('clubLinks.title')}
            action={
                canWrite && links !== null && (
                    <button type="button" onClick={() => setEditing(null)} className={secondaryButtonClass}>
                        <Plus className="h-4 w-4" aria-hidden="true" />
                        {t('clubLinks.new')}
                    </button>
                )
            }
        >
            {failedFor === clubId && links === null ? (
                <LoadError onRetry={() => void load()} />
            ) : links === null ? (
                <LoadingText />
            ) : links.length === 0 ? (
                <EmptyState icon={<Link2 className="h-6 w-6" aria-hidden="true" />} text={t('clubLinks.empty.manage')} />
            ) : (
                <ul className="divide-y divide-hairline">
                    {links.map((link, index) => (
                        <li key={link.id} className="flex items-center justify-between gap-2 py-2">
                            {isSafeLinkUrl(link.url) ? (
                                <a
                                    href={link.url}
                                    {...(/^\s*https:/i.test(link.url) ? { target: '_blank' } : {})}
                                    rel="noopener noreferrer nofollow"
                                    className="flex min-w-0 items-center gap-2 rounded-lg hover:text-primary-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary-text"
                                >
                                    <LinkLabel link={link} />
                                </a>
                            ) : (
                                <span className="flex min-w-0 items-center gap-2">
                                    <LinkLabel link={link} />
                                </span>
                            )}
                            {canWrite && (
                                <div className="flex shrink-0 items-center gap-0.5">
                                    <button data-write type="button" disabled={busy || index === 0} onClick={() => void move(index, -1)} className={`${iconButtonClass} disabled:opacity-40`} aria-label={t('clubLinks.moveUp')} title={t('clubLinks.moveUp')}>
                                        <ArrowUp className="h-4 w-4" />
                                    </button>
                                    <button data-write type="button" disabled={busy || index === links.length - 1} onClick={() => void move(index, 1)} className={`${iconButtonClass} disabled:opacity-40`} aria-label={t('clubLinks.moveDown')} title={t('clubLinks.moveDown')}>
                                        <ArrowDown className="h-4 w-4" />
                                    </button>
                                    <button data-write type="button" disabled={busy} onClick={() => setEditing(link)} className={iconButtonClass} aria-label={t('clubLinks.edit')} title={t('clubLinks.edit')}>
                                        <Pencil className="h-4 w-4" />
                                    </button>
                                    <button data-write type="button" disabled={busy} onClick={() => void remove(link)} className={iconButtonClass} aria-label={t('clubLinks.delete')} title={t('clubLinks.delete')}>
                                        <Trash2 className="h-4 w-4" />
                                    </button>
                                </div>
                            )}
                        </li>
                    ))}
                </ul>
            )}
            {actionError && (
                <p role="alert" className="mt-2 text-sm text-destructive">
                    {actionError}
                </p>
            )}
            {editing !== undefined && <LinkFormDialog clubId={clubId} link={editing} onClose={() => setEditing(undefined)} onSaved={load} />}
            {dialog}
        </SectionCard>
    );
}
