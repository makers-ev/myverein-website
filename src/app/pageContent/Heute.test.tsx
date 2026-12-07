// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';

import HeutePageContent from './Heute';
import type { ClubSetup } from '@/lib/clubSetup';

vi.mock('@/contexts/LanguageContext', () => ({ useLanguage: () => ({ t: (k: string, p?: Record<string, unknown>) => (p ? `${k} ${JSON.stringify(p)}` : k), language: 'de' }) }));
vi.mock('next/link', () => ({ default: ({ href, children, ...rest }: { href: string; children: ReactNode }) => <a href={href} {...rest}>{children}</a> }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: vi.fn() }) }));
vi.mock('@/components/HelpLink', () => ({ default: () => null }));
let permissions: string[] | null = ['club_info:write'];
vi.mock('@/components/shell/ActiveClubProvider', () => ({
    useActiveClub: () => ({ permissions, clubs: [{ clubId: 'c1', clubName: 'Verein' }], failed: false, hasWards: false, activeClub: { clubId: 'c1', clubName: 'Verein' }, reload: vi.fn() }),
}));
const apiFetch = vi.fn();
vi.mock('@/lib/api-client', () => ({ apiFetch: (path: string) => apiFetch(path) }));

type Hook = { status: 'idle' | 'loading' | 'ready' | 'unavailable' | 'error'; setup: ClubSetup | null; busy: boolean; actionError: null; update: ReturnType<typeof vi.fn>; retry: ReturnType<typeof vi.fn> };
let hook: Hook;
vi.mock('@/lib/useClubSetup', () => ({ useClubSetup: () => hook }));

const today = (setup?: { done: string[]; open: string[] }) => ({ data: { generatedAt: 'x', openRsvps: [], cancelled: [], unreadAnnouncements: 0, dueReturns: [], openBallots: 0, ...(setup ? { setup } : {}) } });
const setupOf = (over: Partial<ClubSetup> = {}): ClubSetup => ({
    steps: [{ key: 'logo', phase: 'grundlagen', required: true, state: 'open', acknowledged: false, ackable: false, canEdit: true }],
    progress: { done: 0, total: 1 },
    dismissed: false,
    introPending: false,
    ...over,
});
const hookOf = (status: Hook['status'], setup: ClubSetup | null = null): Hook => ({ status, setup, busy: false, actionError: null, update: vi.fn().mockResolvedValue(true), retry: vi.fn() });

beforeEach(() => {
    apiFetch.mockReset();
    permissions = ['club_info:write'];
});
afterEach(cleanup);

describe('Heute setup checklist', () => {
    it('shows the new checklist (full setup data) for an administrator', async () => {
        apiFetch.mockResolvedValue(today({ done: [], open: ['logo'] }));
        hook = hookOf('ready', setupOf());
        render(<HeutePageContent />);
        expect(await screen.findByText('setup.step.logo.title')).not.toBeNull();
        expect(screen.getByRole('button', { name: 'setup.hide' })).not.toBeNull();
        expect(screen.queryByText('today.setup.logo')).toBeNull();
    });

    it('stays away once hidden for the club or when every mandatory step is done', async () => {
        apiFetch.mockResolvedValue(today({ done: [], open: ['logo'] }));
        hook = hookOf('ready', setupOf({ dismissed: true }));
        render(<HeutePageContent />);
        await screen.findByText('today.empty.title');
        expect(screen.queryByText('today.setup.title')).toBeNull();
        cleanup();
        hook = hookOf('ready', setupOf({ progress: { done: 1, total: 1 } }));
        render(<HeutePageContent />);
        await screen.findByText('today.empty.title');
        expect(screen.queryByText('today.setup.title')).toBeNull();
    });

    it.each(['unavailable', 'error', 'idle'] as const)('falls back to the five old steps of today.setup when the new endpoint is %s', async (status) => {
        apiFetch.mockResolvedValue(today({ done: ['logo'], open: ['departments', 'calendar'] }));
        hook = hookOf(status);
        render(<HeutePageContent />);
        expect(await screen.findByText('today.setup.departments')).not.toBeNull();
        expect(screen.getByText('today.setup.logo')).not.toBeNull();
        expect(screen.queryByRole('button', { name: 'setup.hide' })).toBeNull();
    });

    it('shows no checklist while the new data is loading (no flash of the old list)', async () => {
        apiFetch.mockResolvedValue(today({ done: [], open: ['logo'] }));
        hook = hookOf('loading');
        render(<HeutePageContent />);
        await screen.findByText('today.empty.title');
        await waitFor(() => expect(screen.queryByText('today.setup.departments')).toBeNull());
        expect(screen.queryByText('today.setup.title')).toBeNull();
    });

    it('shows no old list while the rights are still unknown (idle without permissions)', async () => {
        permissions = null;
        apiFetch.mockResolvedValue(today({ done: ['logo'], open: ['departments'] }));
        hook = hookOf('idle');
        render(<HeutePageContent />);
        await screen.findByText('today.empty.title');
        expect(screen.queryByText('today.setup.departments')).toBeNull();
    });
});
