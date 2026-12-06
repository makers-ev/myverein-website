// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import MoreClubsSection from './MoreClubsSection';
import { markCreateIntent, markJoinIntent } from '@/lib/joinIntent';

vi.mock('@/contexts/LanguageContext', () => ({ useLanguage: () => ({ t: (k: string, p?: Record<string, unknown>) => (p ? `${k} ${JSON.stringify(p)}` : k), language: 'de' }) }));
vi.mock('@/components/publicClub/ClubFinder', () => ({ default: () => <div data-testid="finder" /> }));
vi.mock('@/components/verein/JoinClubCard', () => ({ default: () => <div data-testid="join-card" /> }));
vi.mock('@/components/verein/ClubRegistrationWizard', () => ({
    default: ({ initial, onCancel }: { initial: { clubName?: string } | null; onCancel: () => void }) => (
        <div data-testid="wizard">
            {initial ? `draft:${initial.clubName}` : 'new'}
            <button type="button" onClick={onCancel}>
                cancel
            </button>
        </div>
    ),
}));
const apiFetch = vi.fn();
vi.mock('@/lib/api-client', () => ({ apiFetch: (path: string) => apiFetch(path) }));

const reg = (status: string, clubName = 'Neu e. V.') => ({ id: 'r1', status, clubName, submittedAt: null, reviewNote: null });

beforeEach(() => {
    sessionStorage.clear();
    apiFetch.mockReset();
    apiFetch.mockResolvedValue({ data: [] });
});
afterEach(cleanup);

describe('MoreClubsSection', () => {
    it('is closed by default and offers join and found once opened by hand', async () => {
        render(<MoreClubsSection onRefreshClubs={() => undefined} />);
        expect(screen.queryByTestId('join-card')).toBeNull();
        expect(apiFetch).not.toHaveBeenCalled();
        await userEvent.click(screen.getByRole('button', { name: /verein\.more\.title/ }));
        expect(screen.getByTestId('join-card')).not.toBeNull();
        expect(await screen.findByText('verein.more.create.title')).not.toBeNull();
        expect(apiFetch).toHaveBeenCalledWith('/club-registrations/mine');
        expect(screen.queryByTestId('wizard')).toBeNull();
    });

    it('a join intent opens the area without the wizard', async () => {
        markJoinIntent();
        render(<MoreClubsSection onRefreshClubs={() => undefined} />);
        expect(screen.getByTestId('join-card')).not.toBeNull();
        await screen.findByText('verein.more.create.title');
        expect(screen.queryByTestId('wizard')).toBeNull();
        expect(sessionStorage.getItem('myverein.joinIntent')).toBeNull();
    });

    it('a create intent opens the founding wizard (allowed with a club, D1)', async () => {
        markCreateIntent();
        render(<MoreClubsSection onRefreshClubs={() => undefined} />);
        expect(await screen.findByTestId('wizard')).not.toBeNull();
        expect(screen.getByTestId('wizard').textContent).toContain('new');
    });

    it('continues a saved draft', async () => {
        apiFetch.mockResolvedValue({ data: [reg('draft', 'Entwurf e. V.')] });
        markCreateIntent();
        render(<MoreClubsSection onRefreshClubs={() => undefined} />);
        expect((await screen.findByTestId('wizard')).textContent).toContain('draft:Entwurf e. V.');
    });

    it('shows the status instead of a second wizard while an application is under review', async () => {
        apiFetch.mockResolvedValue({ data: [reg('pending')] });
        markCreateIntent();
        render(<MoreClubsSection onRefreshClubs={() => undefined} />);
        expect(await screen.findByText('verein.create.status.pending.title')).not.toBeNull();
        expect(screen.queryByTestId('wizard')).toBeNull();
    });

    it('reacts to an intent while the page is already open', async () => {
        render(<MoreClubsSection onRefreshClubs={() => undefined} />);
        expect(screen.queryByTestId('join-card')).toBeNull();
        act(() => markCreateIntent());
        expect(await screen.findByTestId('wizard')).not.toBeNull();
        expect(screen.getByTestId('join-card')).not.toBeNull();
    });

    it('leaving the wizard returns to the card', async () => {
        markCreateIntent();
        render(<MoreClubsSection onRefreshClubs={() => undefined} />);
        await userEvent.click(await screen.findByRole('button', { name: 'cancel' }));
        await waitFor(() => expect(screen.queryByTestId('wizard')).toBeNull());
        expect(await screen.findByText('verein.more.create.title')).not.toBeNull();
    });

    it('shows an error with retry when the registrations cannot be loaded', async () => {
        apiFetch.mockRejectedValue(new Error('offline'));
        markJoinIntent();
        render(<MoreClubsSection onRefreshClubs={() => undefined} />);
        expect(await screen.findByRole('alert')).not.toBeNull();
        expect(screen.getByText('verein.more.create.title')).not.toBeNull();
    });
});
