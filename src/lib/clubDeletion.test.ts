import { describe, expect, it } from 'vitest';

import { ApiError } from '@/lib/api-client';
import { memberErrorKey } from '@/lib/clubMembers';
import {
    type ArchiveExport,
    archiveView,
    canCancelDeletion,
    canExportArchive,
    confirmNameMatches,
    daysUntil,
    deletionErrorKey,
    isClubOwner,
    needsTwoFactorCode,
    normalizeDeletionStatus,
} from './clubDeletion';

const err = (status: number, code: string, detailsCode?: string) => new ApiError(status, code, 'x', detailsCode ? { code: detailsCode } : undefined);
const archive = (over: Partial<ArchiveExport>): ArchiveExport => ({ id: 'a', status: 'ready', createdAt: '2026-12-01T00:00:00Z', finishedAt: null, expiresAt: '2999-01-01T00:00:00Z', sizeBytes: 10, fileCount: 2, errorCode: null, downloadPath: '/clubs/c/archive-export/a/download', ...over });

describe('normalizeDeletionStatus', () => {
    it('is none for no request or garbage', () => {
        expect(normalizeDeletionStatus({ pending: false, status: 'none', scheduledFor: null, requestedAt: null, origin: null })).toEqual({ pending: false, status: 'none', scheduledFor: null, requestedAt: null, origin: null });
        expect(normalizeDeletionStatus(null).pending).toBe(false);
        expect(normalizeDeletionStatus({ status: 'weird' }).status).toBe('none');
    });
    it('keeps a pending request with its origin', () => {
        expect(normalizeDeletionStatus({ pending: true, status: 'requested', scheduledFor: '2027-01-08T00:00:00Z', requestedAt: '2026-12-09T00:00:00Z', origin: 'platform' })).toEqual({
            pending: true,
            status: 'requested',
            scheduledFor: '2027-01-08T00:00:00Z',
            requestedAt: '2026-12-09T00:00:00Z',
            origin: 'platform',
        });
    });
});

describe('roles', () => {
    it('detects the owner in a role list', () => {
        expect(isClubOwner('owner')).toBe(true);
        expect(isClubOwner('admin, owner')).toBe(true);
        expect(isClubOwner('member')).toBe(false);
        expect(isClubOwner(undefined)).toBe(false);
    });
    it('allows the archive for the owner or privacy:manage plus members:read_sensitive, deny by default', () => {
        expect(canExportArchive(true, [])).toBe(true);
        expect(canExportArchive(false, ['privacy:manage', 'members:read_sensitive'])).toBe(true);
        expect(canExportArchive(false, ['privacy:manage'])).toBe(false);
        expect(canExportArchive(false, ['members:read_sensitive'])).toBe(false);
        expect(canExportArchive(false, null)).toBe(false);
    });
    it('lets the owner cancel only own, not running requests', () => {
        const base = normalizeDeletionStatus({ pending: true, status: 'requested', scheduledFor: 'x', requestedAt: 'y', origin: 'owner' });
        expect(canCancelDeletion(base)).toBe(true);
        expect(canCancelDeletion({ ...base, status: 'on_hold' })).toBe(true);
        expect(canCancelDeletion({ ...base, status: 'deleting' })).toBe(false);
        expect(canCancelDeletion({ ...base, origin: 'platform' })).toBe(false);
        expect(canCancelDeletion(normalizeDeletionStatus(null))).toBe(false);
    });
});

describe('confirmNameMatches', () => {
    it('compares like the backend: whitespace collapsed, case sensitive', () => {
        expect(confirmNameMatches('  TSV   Muster ', 'TSV Muster')).toBe(true);
        expect(confirmNameMatches('tsv muster', 'TSV Muster')).toBe(false);
        expect(confirmNameMatches('', '')).toBe(false);
        expect(confirmNameMatches('Verein', null)).toBe(false);
    });
});

describe('archiveView', () => {
    it('maps the export states', () => {
        expect(archiveView(null)).toBe('none');
        expect(archiveView(archive({ status: 'queued', downloadPath: null }))).toBe('busy');
        expect(archiveView(archive({ status: 'running', downloadPath: null }))).toBe('busy');
        expect(archiveView(archive({}))).toBe('ready');
        expect(archiveView(archive({ status: 'failed', downloadPath: null, errorCode: 'archive_failed' }))).toBe('failed');
        expect(archiveView(archive({ status: 'expired', downloadPath: null }))).toBe('expired');
    });
    it('treats a ready export past its expiry or without download path as expired', () => {
        expect(archiveView(archive({ expiresAt: '2020-01-01T00:00:00Z' }))).toBe('expired');
        expect(archiveView(archive({ downloadPath: null }))).toBe('expired');
    });
});

describe('error mapping', () => {
    it('maps the documented deletion error codes', () => {
        expect(deletionErrorKey(err(422, 'VALIDATION_ERROR', 'confirm_name_mismatch'))).toBe('clubDeletion.err.nameMismatch');
        expect(deletionErrorKey(err(403, 'FORBIDDEN', 'reauth_required'))).toBe('clubDeletion.err.reauthRequired');
        expect(deletionErrorKey(err(403, 'FORBIDDEN', 'reauth_failed'))).toBe('clubDeletion.err.reauthFailed');
        expect(deletionErrorKey(err(403, 'FORBIDDEN', 'reauth_2fa_required'))).toBe('clubDeletion.err.reauth2faRequired');
        expect(deletionErrorKey(err(403, 'FORBIDDEN', 'impersonation_not_allowed'))).toBe('clubDeletion.err.impersonation');
        expect(deletionErrorKey(err(403, 'FORBIDDEN', 'platform_deletion'))).toBe('clubDeletion.err.platform');
        expect(deletionErrorKey(err(409, 'CONFLICT', 'deletion_already_requested'))).toBe('clubDeletion.err.alreadyRequested');
        expect(deletionErrorKey(err(409, 'CONFLICT', 'deletion_running'))).toBe('clubDeletion.err.running');
        expect(deletionErrorKey(err(409, 'CONFLICT', 'archive_in_progress'))).toBe('clubDeletion.err.archiveInProgress');
        expect(deletionErrorKey(err(409, 'CONFLICT', 'archive_not_ready'))).toBe('clubDeletion.err.archiveNotReady');
    });
    it('falls back to the shared mapping (rate limit, network)', () => {
        expect(deletionErrorKey(err(429, 'RATE_LIMITED'))).toBe(memberErrorKey(err(429, 'RATE_LIMITED')));
        expect(deletionErrorKey(new TypeError('network'))).toBe('verein.err.network');
    });
    it('asks for the two-factor code only when the server did', () => {
        expect(needsTwoFactorCode(err(403, 'FORBIDDEN', 'reauth_2fa_required'))).toBe(true);
        expect(needsTwoFactorCode(err(403, 'FORBIDDEN', 'reauth_failed'))).toBe(false);
        expect(needsTwoFactorCode(new Error('x'))).toBe(false);
    });
    it('turns CLUB_DELETION_PENDING into the friendly read-only text everywhere', () => {
        expect(memberErrorKey(err(403, 'CLUB_DELETION_PENDING'))).toBe('err.clubDeletionPending');
        expect(memberErrorKey(err(403, 'FORBIDDEN', 'club_deletion_pending'))).toBe('err.clubDeletionPending');
        expect(deletionErrorKey(err(403, 'CLUB_DELETION_PENDING'))).toBe('err.clubDeletionPending');
    });
});

describe('daysUntil', () => {
    it('rounds up and never goes negative', () => {
        const now = Date.parse('2026-12-01T00:00:00Z');
        expect(daysUntil('2026-12-03T12:00:00Z', now)).toBe(3);
        expect(daysUntil('2026-11-01T00:00:00Z', now)).toBe(0);
        expect(daysUntil(null, now)).toBeNull();
    });
});
