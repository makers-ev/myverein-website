'use client';

import { useCallback, useEffect, useState } from 'react';
import { CircleHelp, Download, TriangleAlert } from 'lucide-react';

import { ConfirmModal, errorMessage, Field, FormModal, inputClass, primaryButtonClass, secondaryButtonClass, SectionCard } from '@/components/standorte/ui';
import { PasswordInput } from '@/components/PasswordInput';
import { useActiveClub } from '@/components/shell/ActiveClubProvider';
import { useLanguage } from '@/contexts/LanguageContext';
import { apiFetch } from '@/lib/api-client';
import {
    type ArchiveExport,
    archiveView,
    canCancelDeletion,
    confirmNameMatches,
    type DeletionPreview,
    type DeletionStatus,
    deletionErrorKey,
    needsTwoFactorCode,
    normalizeDeletionStatus,
} from '@/lib/clubDeletion';
import { formatDate } from '@/lib/clubMembers';
import { PENDING_DOCS, docsUrl } from '@/lib/docs';
import { downloadDocument, formatBytes } from '@/lib/documents';
import { UI_BTN_DANGER } from '@/lib/uiClasses';

const POLL_MS = 5000;

/** Guide for the whole flow (docs portal); same look as the shared HelpLink, but for a page that is not in `DOCS_TOPICS` yet. */
function GuideLink() {
    const { t } = useLanguage();
    return (
        <a
            href={docsUrl(PENDING_DOCS.deleteClub)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t('clubDeletion.help')}
            title={t('clubDeletion.help')}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary-text"
        >
            <CircleHelp aria-hidden="true" className="h-5 w-5" />
        </a>
    );
}

/** Archive export card (owner, or privacy:manage + members:read_sensitive): start, poll while building, authenticated download. */
function ArchiveCard({ clubId }: { clubId: string }) {
    const { t, language } = useLanguage();
    const [archive, setArchive] = useState<ArchiveExport | null | undefined>(undefined);
    const [loadError, setLoadError] = useState<string | null>(null);
    const [actionError, setActionError] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);
    const path = `/clubs/${encodeURIComponent(clubId)}/archive-export`;

    const load = useCallback(async () => {
        try {
            const res = await apiFetch<{ data: ArchiveExport | null }>(path);
            setArchive(res.data);
            setLoadError(null);
        } catch (err) {
            setLoadError(errorMessage(err, t));
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [path]);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        void load();
    }, [load]);

    const view = archive === undefined ? null : archiveView(archive);
    useEffect(() => {
        if (view !== 'busy') return;
        const id = setTimeout(() => void load(), POLL_MS);
        return () => clearTimeout(id);
    }, [view, archive, load]);

    async function start() {
        setBusy(true);
        setActionError(null);
        try {
            const res = await apiFetch<{ data: ArchiveExport }>(path, { method: 'POST' });
            setArchive(res.data);
        } catch (err) {
            setActionError(t(deletionErrorKey(err)));
            // 409 archive_in_progress: show the build that is already running.
            void load();
        } finally {
            setBusy(false);
        }
    }

    async function download() {
        if (!archive?.downloadPath) return;
        setBusy(true);
        setActionError(null);
        try {
            await downloadDocument(archive.downloadPath, 'vereinsarchiv.zip');
        } catch (err) {
            setActionError(t(deletionErrorKey(err)));
            // Expired or not ready any more: refresh the state shown.
            void load();
        } finally {
            setBusy(false);
        }
    }

    return (
        <div className="rounded-lg border border-control p-3">
            <h3 className="text-sm font-semibold text-foreground">{t('clubDeletion.archive.title')}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{t('clubDeletion.archive.intro')}</p>
            <div className="mt-3 space-y-2 text-sm">
                {loadError && (
                    <p role="alert" className="text-destructive">
                        {loadError}{' '}
                        <button type="button" onClick={() => void load()} className="font-semibold underline">
                            {t('clubDeletion.retry')}
                        </button>
                    </p>
                )}
                {archive === undefined && !loadError && <p className="text-muted-foreground">{t('clubDeletion.loading')}</p>}
                {view === 'none' && <p className="text-foreground">{t('clubDeletion.archive.none')}</p>}
                {view === 'busy' && (
                    <p role="status" className="text-foreground">
                        {t('clubDeletion.archive.busy')}
                    </p>
                )}
                {view === 'ready' && archive && (
                    <p role="status" className="text-foreground">
                        {t('clubDeletion.archive.ready', { size: formatBytes(archive.sizeBytes ?? 0, language), count: archive.fileCount ?? 0, date: formatDate(archive.expiresAt, language) })}
                    </p>
                )}
                {view === 'expired' && <p className="text-foreground">{t('clubDeletion.archive.expired')}</p>}
                {view === 'failed' && archive && (
                    <p role="alert" className="text-destructive">
                        {t(archive.errorCode === 'archive_too_large' ? 'clubDeletion.archive.tooLarge' : 'clubDeletion.archive.failed')}
                    </p>
                )}
                {actionError && (
                    <p role="alert" className="text-destructive">
                        {actionError}
                    </p>
                )}
                <div className="flex flex-wrap gap-2">
                    {view === 'ready' && (
                        <button type="button" disabled={busy} onClick={() => void download()} className={primaryButtonClass}>
                            <Download className="h-4 w-4" aria-hidden="true" />
                            {t('clubDeletion.archive.download')}
                        </button>
                    )}
                    {view !== null && view !== 'busy' && (
                        <button type="button" disabled={busy} onClick={() => void start()} className={view === 'ready' ? secondaryButtonClass : primaryButtonClass}>
                            {t(view === 'none' ? 'clubDeletion.archive.start' : 'clubDeletion.archive.restart')}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}

function PreviewBlock({ preview }: { preview: DeletionPreview }) {
    const { t, language } = useLanguage();
    const open: string[] = [];
    if (preview.openItems.runningBallots > 0) open.push(t('clubDeletion.preview.open.ballots', { count: preview.openItems.runningBallots }));
    if (preview.openItems.borrowedItems > 0) open.push(t('clubDeletion.preview.open.loans', { count: preview.openItems.borrowedItems }));
    if (preview.openItems.pendingExitRequests > 0) open.push(t('clubDeletion.preview.open.exits', { count: preview.openItems.pendingExitRequests }));
    const retention: string[] = [];
    if (preview.retentionHints.documentsUnderRetention > 0) retention.push(t('clubDeletion.preview.retention.docs', { count: preview.retentionHints.documentsUnderRetention }));
    if (preview.retentionHints.documentsOnLegalHold > 0) retention.push(t('clubDeletion.preview.retention.docHold', { count: preview.retentionHints.documentsOnLegalHold }));
    if (preview.retentionHints.membersOnLegalHold > 0) retention.push(t('clubDeletion.preview.retention.memberHold', { count: preview.retentionHints.membersOnLegalHold }));
    const c = preview.counts;
    return (
        <div className="space-y-3 rounded-lg border border-control p-3 text-sm">
            <h3 className="font-semibold text-foreground">{t('clubDeletion.preview.title')}</h3>
            <p className="text-foreground">{t('clubDeletion.preview.counts', { members: c.members, active: c.activeMembers, documents: c.documents, files: c.files, size: formatBytes(c.fileBytes, language) })}</p>
            <p className="text-muted-foreground">{t('clubDeletion.preview.date', { date: formatDate(preview.scheduledForIfRequestedNow, language) })}</p>
            <div>
                <h4 className="font-medium text-foreground">{t('clubDeletion.preview.open.title')}</h4>
                {open.length === 0 ? (
                    <p className="text-muted-foreground">{t('clubDeletion.preview.open.none')}</p>
                ) : (
                    <ul className="list-disc pl-5 text-foreground">
                        {open.map((o) => (
                            <li key={o}>{o}</li>
                        ))}
                    </ul>
                )}
            </div>
            <div>
                <h4 className="font-medium text-foreground">{t('clubDeletion.preview.retention.title')}</h4>
                {retention.length === 0 ? (
                    <p className="text-muted-foreground">{t('clubDeletion.preview.retention.none')}</p>
                ) : (
                    <>
                        <ul className="list-disc pl-5 text-foreground">
                            {retention.map((o) => (
                                <li key={o}>{o}</li>
                            ))}
                        </ul>
                        <p className="mt-1 text-muted-foreground">{t('clubDeletion.preview.retention.note')}</p>
                    </>
                )}
            </div>
        </div>
    );
}

interface Props {
    clubId: string;
    clubName: string;
    isOwner: boolean;
    canExport: boolean;
}

/**
 * "Verein bei MyVerein löschen" in Verein -> Einstellungen (Wave 18 W1). The owner sees the whole flow (preview, archive,
 * confirmation dialog with the club name and a fresh password, status with cancel); a privacy officer without the owner role
 * only sees the archive export. The server decides everything again, this only hides what a role cannot do.
 */
export default function ClubDeletionPanel({ clubId, clubName, isOwner, canExport }: Props) {
    const { t, language } = useLanguage();
    const { reload } = useActiveClub();
    const [status, setStatus] = useState<DeletionStatus | null>(null);
    const [loadError, setLoadError] = useState(false);
    const [preview, setPreview] = useState<DeletionPreview | null>(null);
    const [previewBusy, setPreviewBusy] = useState(false);
    const [previewError, setPreviewError] = useState<string | null>(null);
    const [dialog, setDialog] = useState(false);
    const [cancelOpen, setCancelOpen] = useState(false);
    const [confirmName, setConfirmName] = useState('');
    const [password, setPassword] = useState('');
    const [twoFactorCode, setTwoFactorCode] = useState('');
    const [askTwoFactor, setAskTwoFactor] = useState(false);
    const [reason, setReason] = useState('');
    const base = `/clubs/${encodeURIComponent(clubId)}/deletion`;

    const loadStatus = useCallback(async () => {
        setLoadError(false);
        try {
            const res = await apiFetch<{ data: unknown }>(base);
            setStatus(normalizeDeletionStatus(res.data));
        } catch {
            setLoadError(true);
        }
    }, [base]);

    useEffect(() => {
        if (!isOwner) return;
        // eslint-disable-next-line react-hooks/set-state-in-effect
        void loadStatus();
    }, [isOwner, loadStatus]);

    async function runPreview() {
        setPreviewBusy(true);
        setPreviewError(null);
        try {
            const res = await apiFetch<{ data: DeletionPreview }>(`${base}/preview`, { method: 'POST' });
            setPreview(res.data);
        } catch (err) {
            setPreviewError(t(deletionErrorKey(err)));
        } finally {
            setPreviewBusy(false);
        }
    }

    function closeDialog() {
        setDialog(false);
        setPassword('');
        setTwoFactorCode('');
        setConfirmName('');
        setAskTwoFactor(false);
    }

    async function submit(): Promise<string | null> {
        try {
            const res = await apiFetch<{ data: unknown }>(base, {
                method: 'POST',
                body: { confirmName, password, ...(twoFactorCode.trim() ? { twoFactorCode: twoFactorCode.trim() } : {}), ...(reason.trim() ? { reason: reason.trim() } : {}) },
            });
            setStatus(normalizeDeletionStatus(res.data));
            setReason('');
            setPreview(null);
            reload();
            return null;
        } catch (err) {
            if (needsTwoFactorCode(err)) setAskTwoFactor(true);
            // 409: somebody else already requested it -- show the real state behind the dialog.
            if (deletionErrorKey(err) === 'clubDeletion.err.alreadyRequested') void loadStatus();
            return t(deletionErrorKey(err));
        }
    }

    async function cancel(): Promise<string | null> {
        try {
            const res = await apiFetch<{ data: unknown }>(base, { method: 'DELETE' });
            setStatus(normalizeDeletionStatus(res.data));
            reload();
            return null;
        } catch (err) {
            void loadStatus();
            return t(deletionErrorKey(err));
        }
    }

    if (!isOwner) {
        return canExport ? (
            <SectionCard title={t('clubDeletion.archive.title')}>
                <p className="mb-3 text-sm text-muted-foreground">{t('clubDeletion.archive.rights')}</p>
                <ArchiveCard clubId={clubId} />
            </SectionCard>
        ) : null;
    }

    const requested = status?.pending ? status : null;
    const canSubmit = confirmNameMatches(confirmName, clubName) && password.length > 0 && (!askTwoFactor || twoFactorCode.trim().length > 0);

    return (
        <SectionCard title={t('clubDeletion.title')} action={<GuideLink />}>
            <div data-readonly-exempt="" className="space-y-4">
                {loadError && (
                    <p role="alert" className="text-sm text-destructive">
                        {t('clubDeletion.load.error')}{' '}
                        <button type="button" onClick={() => void loadStatus()} className="font-semibold underline">
                            {t('clubDeletion.retry')}
                        </button>
                    </p>
                )}
                {!status && !loadError && <p className="text-sm text-muted-foreground">{t('clubDeletion.loading')}</p>}

                {status && requested && (
                    <div role="status" className="space-y-2 rounded-lg border border-destructive/40 bg-destructive-soft p-3 text-sm text-foreground">
                        <p className="flex items-start gap-2 font-semibold">
                            <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-destructive" aria-hidden="true" />
                            {requested.status === 'deleting'
                                ? t('clubDeletion.status.deleting')
                                : requested.status === 'on_hold'
                                  ? t('clubDeletion.status.onHold')
                                  : t('clubDeletion.status.requested', { date: formatDate(requested.scheduledFor, language) })}
                        </p>
                        {requested.requestedAt && <p className="text-muted-foreground">{t('clubDeletion.status.requestedAt', { date: formatDate(requested.requestedAt, language) })}</p>}
                        {requested.origin === 'platform' && <p>{t('clubDeletion.status.platform')}</p>}
                        {canCancelDeletion(requested) && (
                            <button type="button" onClick={() => setCancelOpen(true)} className={primaryButtonClass}>
                                {t('clubDeletion.status.cancel')}
                            </button>
                        )}
                    </div>
                )}

                {status && !requested && (
                    <>
                        <p className="text-sm text-foreground">{t('clubDeletion.intro', { days: preview?.graceDays ?? 30 })}</p>
                        <p className="text-sm text-muted-foreground">{t('clubDeletion.notLegal')}</p>
                        {preview ? (
                            <PreviewBlock preview={preview} />
                        ) : (
                            <div>
                                <button type="button" disabled={previewBusy} onClick={() => void runPreview()} className={secondaryButtonClass}>
                                    {t(previewBusy ? 'clubDeletion.preview.loading' : 'clubDeletion.preview.start')}
                                </button>
                                {previewError && (
                                    <p role="alert" className="mt-2 text-sm text-destructive">
                                        {previewError}
                                    </p>
                                )}
                            </div>
                        )}
                    </>
                )}

                {status && <ArchiveCard clubId={clubId} />}

                {status && !requested && preview && (
                    <button type="button" onClick={() => setDialog(true)} className={UI_BTN_DANGER}>
                        {t('clubDeletion.open')}
                    </button>
                )}
            </div>

            <FormModal open={dialog} title={t('clubDeletion.dialog.title')} submitLabel={t('clubDeletion.dialog.submit')} cancelLabel={t('clubDeletion.dialog.cancel')} canSubmit={canSubmit} onClose={closeDialog} onSubmit={submit}>
                <p className="text-sm text-foreground">{t('clubDeletion.dialog.warning')}</p>
                <Field label={t('clubDeletion.dialog.name')}>
                    <input value={confirmName} onChange={(e) => setConfirmName(e.target.value)} autoComplete="off" spellCheck={false} className={inputClass} aria-describedby="club-deletion-name-hint" />
                </Field>
                <p id="club-deletion-name-hint" className="-mt-2 text-xs text-muted-foreground">
                    {t('clubDeletion.dialog.nameHint', { name: clubName })}
                </p>
                <label className="block">
                    <span className="mb-1 block text-xs font-medium text-muted-foreground">{t('clubDeletion.dialog.password')}</span>
                    <PasswordInput value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
                </label>
                {askTwoFactor && (
                    <Field label={t('clubDeletion.dialog.code')}>
                        <input value={twoFactorCode} onChange={(e) => setTwoFactorCode(e.target.value)} inputMode="numeric" autoComplete="one-time-code" className={inputClass} aria-describedby="club-deletion-2fa-hint" />
                    </Field>
                )}
                {askTwoFactor && (
                    <p id="club-deletion-2fa-hint" className="-mt-2 text-xs text-muted-foreground">
                        {t('clubDeletion.dialog.codeHint')}
                    </p>
                )}
                <Field label={t('clubDeletion.dialog.reason')}>
                    <textarea value={reason} onChange={(e) => setReason(e.target.value)} maxLength={500} rows={3} className={inputClass} aria-describedby="club-deletion-reason-hint" />
                </Field>
                <p id="club-deletion-reason-hint" className="-mt-2 text-xs text-muted-foreground">
                    {t('clubDeletion.dialog.reasonHint')}
                </p>
            </FormModal>

            <ConfirmModal open={cancelOpen} title={t('clubDeletion.cancel.title')} message={t('clubDeletion.cancel.body')} confirmLabel={t('clubDeletion.cancel.confirm')} cancelLabel={t('clubDeletion.cancel.back')} onClose={() => setCancelOpen(false)} onConfirm={cancel} />
        </SectionCard>
    );
}
