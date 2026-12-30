import { ApiError } from '@/lib/api-client';
import { memberErrorKey } from '@/lib/clubMembers';

/**
 * "Verein bei MyVerein löschen" (Wave 18): types of the deletion / archive-export API and the pure helpers around it.
 * The backend never sends names in the preview, never a storage key or file URL for the archive.
 */

export type DeletionStatusName = 'none' | 'requested' | 'on_hold' | 'deleting';

export interface DeletionStatus {
    pending: boolean;
    status: DeletionStatusName;
    scheduledFor: string | null;
    requestedAt: string | null;
    /** Who started the request; a request the platform started cannot be cancelled by the owner. */
    origin: 'owner' | 'platform' | null;
}

export interface DeletionPreview {
    graceDays: number;
    scheduledForIfRequestedNow: string;
    counts: { members: number; activeMembers: number; documents: number; files: number; fileBytes: number };
    openItems: { runningBallots: number; borrowedItems: number; pendingExitRequests: number };
    retentionHints: { documentsUnderRetention: number; documentsOnLegalHold: number; membersOnLegalHold: number };
}

export type ArchiveStatus = 'queued' | 'running' | 'ready' | 'failed' | 'expired';

export interface ArchiveExport {
    id: string;
    status: ArchiveStatus;
    createdAt: string;
    finishedAt: string | null;
    expiresAt: string | null;
    sizeBytes: number | null;
    fileCount: number | null;
    errorCode: 'archive_too_large' | 'archive_failed' | null;
    /** API path (needs the session again), only while downloadable. */
    downloadPath: string | null;
}

const STATUSES: DeletionStatusName[] = ['none', 'requested', 'on_hold', 'deleting'];

export function normalizeDeletionStatus(value: unknown): DeletionStatus {
    const o = value && typeof value === 'object' ? (value as Record<string, unknown>) : {};
    const status = STATUSES.includes(o.status as DeletionStatusName) ? (o.status as DeletionStatusName) : 'none';
    const pending = status !== 'none' && o.pending !== false;
    return {
        pending,
        status: pending ? status : 'none',
        scheduledFor: pending && typeof o.scheduledFor === 'string' ? o.scheduledFor : null,
        requestedAt: pending && typeof o.requestedAt === 'string' ? o.requestedAt : null,
        origin: o.origin === 'platform' ? 'platform' : o.origin === 'owner' ? 'owner' : null,
    };
}

/** `orgRole` from `GET /my-clubs` may be a comma separated list (backend `isOwnerRole`). */
export function isClubOwner(orgRole: string | null | undefined): boolean {
    return (orgRole ?? '').split(',').map((r) => r.trim()).includes('owner');
}

/** Archive export: the owner, or privacy officers (`privacy:manage` and `members:read_sensitive`). Deny by default. */
export function canExportArchive(isOwner: boolean, permissions: readonly string[] | null | undefined): boolean {
    if (isOwner) return true;
    return !!permissions && permissions.includes('privacy:manage') && permissions.includes('members:read_sensitive');
}

/** The owner may cancel only what the owner started and only while it is not running. */
export function canCancelDeletion(s: DeletionStatus): boolean {
    return s.pending && s.origin !== 'platform' && (s.status === 'requested' || s.status === 'on_hold');
}

const normalizeName = (v: string): string => v.normalize('NFC').replace(/\s+/g, ' ').trim();

/** Same comparison as the backend (NFC, whitespace collapsed and trimmed); the server stays authoritative. */
export function confirmNameMatches(input: string, clubName: string | null | undefined): boolean {
    const name = normalizeName(clubName ?? '');
    return name.length > 0 && normalizeName(input) === name;
}

export type ArchiveView = 'none' | 'busy' | 'ready' | 'failed' | 'expired';

export function archiveView(a: ArchiveExport | null, now = Date.now()): ArchiveView {
    if (!a) return 'none';
    if (a.status === 'queued' || a.status === 'running') return 'busy';
    if (a.status === 'failed') return 'failed';
    if (a.status === 'expired' || (a.status === 'ready' && (!a.downloadPath || (a.expiresAt !== null && new Date(a.expiresAt).getTime() <= now)))) return 'expired';
    return 'ready';
}

const DETAIL_KEYS: Record<string, string> = {
    confirm_name_mismatch: 'clubDeletion.err.nameMismatch',
    reauth_required: 'clubDeletion.err.reauthRequired',
    reauth_failed: 'clubDeletion.err.reauthFailed',
    reauth_2fa_required: 'clubDeletion.err.reauth2faRequired',
    reauth_2fa_failed: 'clubDeletion.err.reauth2faFailed',
    deletion_already_requested: 'clubDeletion.err.alreadyRequested',
    impersonation_not_allowed: 'clubDeletion.err.impersonation',
    deletion_running: 'clubDeletion.err.running',
    platform_deletion: 'clubDeletion.err.platform',
    archive_in_progress: 'clubDeletion.err.archiveInProgress',
    archive_not_ready: 'clubDeletion.err.archiveNotReady',
    archive_forbidden: 'clubDeletion.err.archiveForbidden',
    owner_required: 'clubDeletion.err.ownerRequired',
};

/** Translation key for a failed deletion/archive call; falls back to the shared `memberErrorKey` (rate limit, network, ...). */
export function deletionErrorKey(err: unknown): string {
    if (err instanceof ApiError) {
        const code = (err.details as { code?: unknown } | undefined)?.code;
        const fromDetails = typeof code === 'string' ? DETAIL_KEYS[code] : undefined;
        if (fromDetails) return fromDetails;
        // The top-level code of a few conflicts is what the backend sends when `details.code` is absent.
        const fromCode = DETAIL_KEYS[err.code.toLowerCase()];
        if (fromCode) return fromCode;
    }
    return memberErrorKey(err);
}

/** A 2FA code is asked for only after the server said so (the account has two-factor authentication). */
export function needsTwoFactorCode(err: unknown): boolean {
    if (!(err instanceof ApiError)) return false;
    const code = (err.details as { code?: unknown } | undefined)?.code;
    return code === 'reauth_2fa_required' || code === 'reauth_2fa_failed';
}

/** Days from `now` to the date, never below 0 (for "in N Tagen"). */
export function daysUntil(iso: string | null | undefined, now = Date.now()): number | null {
    if (!iso) return null;
    const t = new Date(iso).getTime();
    return Number.isNaN(t) ? null : Math.max(0, Math.ceil((t - now) / 86_400_000));
}
