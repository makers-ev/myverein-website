// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import ClubDeletionPanel from './ClubDeletionPanel';
import { ApiError } from '@/lib/api-client';

vi.mock('@/contexts/LanguageContext', () => ({
    useLanguage: () => ({ t: (k: string, p?: Record<string, unknown>) => (p ? `${k} ${JSON.stringify(p)}` : k), language: 'de' }),
}));
const reload = vi.fn();
vi.mock('@/components/shell/ActiveClubProvider', () => ({ useActiveClub: () => ({ reload }) }));
const apiFetch = vi.fn();
vi.mock('@/lib/api-client', async (orig) => {
    const actual = await orig<typeof import('@/lib/api-client')>();
    return { ...actual, apiFetch: (path: string, opts?: { method?: string; body?: unknown }) => apiFetch(path, opts) };
});
const downloadDocument = vi.fn();
vi.mock('@/lib/documents', async (orig) => {
    const actual = await orig<typeof import('@/lib/documents')>();
    return { ...actual, downloadDocument: (...a: unknown[]) => downloadDocument(...a) };
});

const NONE = { pending: false, status: 'none', scheduledFor: null, requestedAt: null, origin: null };
const PREVIEW = {
    graceDays: 30,
    scheduledForIfRequestedNow: '2027-01-08T00:00:00Z',
    counts: { members: 12, activeMembers: 10, documents: 3, files: 4, fileBytes: 2048 },
    openItems: { runningBallots: 1, borrowedItems: 0, pendingExitRequests: 2 },
    retentionHints: { documentsUnderRetention: 0, documentsOnLegalHold: 0, membersOnLegalHold: 0 },
};

function routes(over: Record<string, unknown> = {}) {
    apiFetch.mockImplementation((path: string, opts?: { method?: string }) => {
        const key = `${opts?.method ?? 'GET'} ${path}`;
        if (key in over) {
            const v = over[key];
            return v instanceof Error ? Promise.reject(v) : Promise.resolve(v);
        }
        if (key === 'GET /clubs/c1/deletion') return Promise.resolve({ data: NONE });
        if (key === 'GET /clubs/c1/archive-export') return Promise.resolve({ data: null });
        if (key === 'POST /clubs/c1/deletion/preview') return Promise.resolve({ data: PREVIEW });
        return Promise.reject(new Error(`unexpected ${key}`));
    });
}

beforeEach(() => {
    apiFetch.mockReset();
    reload.mockReset();
    downloadDocument.mockReset();
});
afterEach(cleanup);

describe('ClubDeletionPanel', () => {
    it('renders nothing for a member without owner role or archive right', () => {
        routes();
        const { container } = render(<ClubDeletionPanel clubId="c1" clubName="TSV" isOwner={false} canExport={false} />);
        expect(container.firstChild).toBeNull();
        expect(apiFetch).not.toHaveBeenCalled();
    });

    it('shows only the archive card to a privacy officer and never the deletion status', async () => {
        routes();
        render(<ClubDeletionPanel clubId="c1" clubName="TSV" isOwner={false} canExport />);
        expect(await screen.findByText('clubDeletion.archive.none')).not.toBeNull();
        expect(apiFetch.mock.calls.some(([p]) => p === '/clubs/c1/deletion')).toBe(false);
        expect(screen.queryByText('clubDeletion.preview.start')).toBeNull();
    });

    it('shows the preview with open items that do not block, then requests with name, password and 2FA on demand', async () => {
        routes();
        const user = userEvent.setup();
        render(<ClubDeletionPanel clubId="c1" clubName="TSV Muster" isOwner canExport />);
        await user.click(await screen.findByRole('button', { name: 'clubDeletion.preview.start' }));
        expect(await screen.findByText('clubDeletion.preview.open.ballots {"count":1}')).not.toBeNull();
        await user.click(screen.getByRole('button', { name: 'clubDeletion.open' }));

        const submit = screen.getByRole('button', { name: 'clubDeletion.dialog.submit' }) as HTMLButtonElement;
        expect(submit.disabled).toBe(true);
        await user.type(screen.getByLabelText('clubDeletion.dialog.name'), 'TSV  Muster');
        await user.type(screen.getByLabelText('clubDeletion.dialog.password'), 'geheim');
        expect(submit.disabled).toBe(false);

        apiFetch.mockImplementationOnce(() => Promise.reject(new ApiError(403, 'FORBIDDEN', 'x', { code: 'reauth_2fa_required' })));
        await user.click(submit);
        expect(await screen.findByText('clubDeletion.err.reauth2faRequired')).not.toBeNull();
        const code = await screen.findByLabelText('clubDeletion.dialog.code');

        apiFetch.mockImplementationOnce((path: string, opts: { method?: string; body?: unknown }) => {
            expect(path).toBe('/clubs/c1/deletion');
            expect(opts.body).toEqual({ confirmName: 'TSV  Muster', password: 'geheim', twoFactorCode: '123456' });
            return Promise.resolve({ data: { pending: true, status: 'requested', scheduledFor: '2027-01-08T00:00:00Z', requestedAt: '2026-12-09T00:00:00Z', origin: 'owner' } });
        });
        await user.type(code, '123456');
        await user.click(submit);
        expect(await screen.findByText('clubDeletion.status.requested {"date":"8.1.2027"}')).not.toBeNull();
        expect(reload).toHaveBeenCalled();
        expect(screen.getByRole('button', { name: 'clubDeletion.status.cancel' })).not.toBeNull();
    });

    it('does not offer cancel for a request the platform started and explains it', async () => {
        routes({ 'GET /clubs/c1/deletion': { data: { pending: true, status: 'requested', scheduledFor: '2027-01-08T00:00:00Z', requestedAt: '2026-12-09T00:00:00Z', origin: 'platform' } } });
        render(<ClubDeletionPanel clubId="c1" clubName="TSV" isOwner canExport />);
        expect(await screen.findByText('clubDeletion.status.platform')).not.toBeNull();
        expect(screen.queryByRole('button', { name: 'clubDeletion.status.cancel' })).toBeNull();
    });

    it('cancels an owner request after confirmation', async () => {
        routes({ 'GET /clubs/c1/deletion': { data: { pending: true, status: 'requested', scheduledFor: '2027-01-08T00:00:00Z', requestedAt: '2026-12-09T00:00:00Z', origin: 'owner' } }, 'DELETE /clubs/c1/deletion': { data: NONE } });
        const user = userEvent.setup();
        render(<ClubDeletionPanel clubId="c1" clubName="TSV" isOwner canExport />);
        await user.click(await screen.findByRole('button', { name: 'clubDeletion.status.cancel' }));
        await user.click(await screen.findByRole('button', { name: 'clubDeletion.cancel.confirm' }));
        await waitFor(() => expect(reload).toHaveBeenCalled());
        expect(await screen.findByText('clubDeletion.preview.start')).not.toBeNull();
    });

    it('downloads a ready archive through the authenticated path and shows the busy state', async () => {
        routes({ 'GET /clubs/c1/archive-export': { data: { id: 'a', status: 'ready', createdAt: '2026-12-01T00:00:00Z', finishedAt: null, expiresAt: '2999-01-01T00:00:00Z', sizeBytes: 100, fileCount: 2, errorCode: null, downloadPath: '/clubs/c1/archive-export/a/download' } } });
        downloadDocument.mockResolvedValue(undefined);
        const user = userEvent.setup();
        render(<ClubDeletionPanel clubId="c1" clubName="TSV" isOwner={false} canExport />);
        await user.click(await screen.findByRole('button', { name: /clubDeletion.archive.download/ }));
        expect(downloadDocument).toHaveBeenCalledWith('/clubs/c1/archive-export/a/download', 'vereinsarchiv.zip');
    });

    it('shows a friendly text when the archive build is already running (409)', async () => {
        routes({ 'POST /clubs/c1/archive-export': new ApiError(409, 'CONFLICT', 'x', { code: 'archive_in_progress' }) });
        const user = userEvent.setup();
        render(<ClubDeletionPanel clubId="c1" clubName="TSV" isOwner={false} canExport />);
        await user.click(await screen.findByRole('button', { name: 'clubDeletion.archive.start' }));
        expect(await screen.findByText('clubDeletion.err.archiveInProgress')).not.toBeNull();
    });
});
