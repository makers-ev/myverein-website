// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';

import NoClubSection from './NoClubSection';
import { consumeClubIntent, markCreateIntent, markJoinIntent } from '@/lib/joinIntent';

vi.mock('@/contexts/LanguageContext', () => ({ useLanguage: () => ({ t: (k: string, p?: Record<string, unknown>) => (p ? `${k} ${JSON.stringify(p)}` : k), language: 'de' }) }));
vi.mock('@/components/publicClub/ClubFinder', () => ({ default: () => <div data-testid="finder" /> }));
vi.mock('@/components/verein/JoinClubCard', () => ({ default: () => <div data-testid="join-card" /> }));
vi.mock('@/components/verein/RejectedApplicationNotice', () => ({ default: () => null }));
vi.mock('@/components/verein/ClubRegistrationWizard', () => ({ default: () => <div data-testid="wizard" /> }));
const apiFetch = vi.fn();
vi.mock('@/lib/api-client', () => ({ apiFetch: (path: string) => apiFetch(path) }));

beforeEach(() => {
    sessionStorage.clear();
    apiFetch.mockReset();
    apiFetch.mockResolvedValue({ data: [] });
});
afterEach(cleanup);

describe('NoClubSection intents', () => {
    it('a create intent opens its own wizard and leaves nothing behind', async () => {
        markCreateIntent();
        render(<NoClubSection onRefreshClubs={() => undefined} />);
        expect(await screen.findByTestId('wizard')).not.toBeNull();
        expect(consumeClubIntent()).toEqual({ join: false, create: false });
    });

    it('a join intent is discarded without opening the wizard', async () => {
        markJoinIntent();
        render(<NoClubSection onRefreshClubs={() => undefined} />);
        expect(await screen.findByTestId('join-card')).not.toBeNull();
        expect(screen.queryByTestId('wizard')).toBeNull();
        expect(consumeClubIntent()).toEqual({ join: false, create: false });
    });

    it('does not open a second wizard while an application is under review', async () => {
        apiFetch.mockResolvedValue({ data: [{ id: 'r', status: 'pending', clubName: 'X', clubId: null, submittedAt: null, reviewNote: null }] });
        markCreateIntent();
        render(<NoClubSection onRefreshClubs={() => undefined} />);
        expect(await screen.findByText('verein.create.status.pending.title')).not.toBeNull();
        expect(screen.queryByTestId('wizard')).toBeNull();
    });
});
