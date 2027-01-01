// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';

import ClubDeletionBanner from './ClubDeletionBanner';

vi.mock('@/contexts/LanguageContext', () => ({
    useLanguage: () => ({ t: (k: string, p?: Record<string, unknown>) => (p ? `${k} ${JSON.stringify(p)}` : k), language: 'de' }),
}));
let active: { deletionScheduledFor?: string | null } | null = null;
vi.mock('@/components/shell/ActiveClubProvider', () => ({ useActiveClub: () => ({ activeClub: active }) }));

afterEach(cleanup);

describe('ClubDeletionBanner', () => {
    it('shows nothing without an announced deletion', () => {
        active = { deletionScheduledFor: null };
        const { container } = render(<ClubDeletionBanner />);
        expect(container.firstChild).toBeNull();
    });
    it('shows the date for every role and links to the guide', () => {
        active = { deletionScheduledFor: '2027-01-08T10:00:00.000Z' };
        render(<ClubDeletionBanner />);
        expect(screen.getByRole('status').textContent).toContain('clubDeletion.banner.title');
        expect(screen.getByRole('status').textContent).toContain('8.1.2027');
        expect(screen.getByRole('link').getAttribute('href')).toMatch(/verein-loeschen$/);
    });
});
