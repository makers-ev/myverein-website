// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';

import { AuthNav } from './AuthNav';

vi.mock('@/contexts/LanguageContext', () => ({ useLanguage: () => ({ t: (k: string) => k }) }));
vi.mock('next/link', () => ({ default: ({ href, children, ...rest }: { href: string; children: ReactNode }) => <a href={href} {...rest}>{children}</a> }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }) }));
vi.mock('@/components/NotificationBell', () => ({ NotificationBell: () => <span data-testid="bell" /> }));
vi.mock('@/components/InboxLink', () => ({ InboxLink: () => <span data-testid="inbox" /> }));
vi.mock('@/lib/familie', async () => {
    const actual = await vi.importActual<typeof import('@/lib/familie')>('@/lib/familie');
    return { ...actual, loadAccountScope: vi.fn().mockRejectedValue(new Error('offline')) };
});
const signOut = vi.fn().mockResolvedValue(undefined);
vi.mock('@/lib/auth-client', () => ({
    authClient: { useSession: () => ({ data: { user: { name: 'Mia Muster', email: 'm@example.test' } }, isPending: false }), signOut: (...a: unknown[]) => signOut(...a) },
}));

const LINKS = [{ name: 'nav.kalender', href: '/kalender' }];

beforeEach(() => signOut.mockClear());
afterEach(cleanup);

describe('AuthNav', () => {
    it('popover: entries stay hidden until the avatar button opens them', () => {
        render(<AuthNav appLinks={LINKS} />);
        expect(screen.queryByText('auth.nav.settings')).toBeNull();
        fireEvent.click(screen.getByRole('button', { expanded: false }));
        expect(screen.getByText('auth.nav.settings')).toBeTruthy();
    });

    it('inline (mobile menu): entries are listed in the flow, no dropdown button', async () => {
        render(<AuthNav appLinks={LINKS} layout="inline" />);
        expect(screen.getByText('auth.nav.settings')).toBeTruthy();
        expect(screen.getByText('auth.nav.signout')).toBeTruthy();
        expect(screen.getByText('Mia Muster')).toBeTruthy();
        expect(screen.queryByRole('button', { expanded: false })).toBeNull();
        await waitFor(() => expect(screen.getByText('nav.kalender').closest('a')?.getAttribute('href')).toBe('/kalender'));
    });

    it('offers "join or found a club" to accounts with a club and remembers the join intent', async () => {
        const familie = await import('@/lib/familie');
        vi.mocked(familie.loadAccountScope).mockResolvedValueOnce({ hasClub: true, hasWards: false });
        render(<AuthNav layout="inline" />);
        const link = await screen.findByText('auth.nav.moreClubs');
        expect(link.closest('a')?.getAttribute('href')).toBe('/verein');
        fireEvent.click(link);
        expect(sessionStorage.getItem('myverein.joinIntent')).toBe('1');
    });

    it('hides "join or found a club" for an external login', async () => {
        const familie = await import('@/lib/familie');
        vi.mocked(familie.loadAccountScope).mockResolvedValueOnce({ hasClub: true, hasWards: false, externalOnly: true });
        render(<AuthNav layout="inline" appLinks={LINKS} />);
        await screen.findByText('nav.kalender');
        expect(screen.queryByText('auth.nav.moreClubs')).toBeNull();
    });

    it('inline: sign out calls the auth client', async () => {
        render(<AuthNav layout="inline" />);
        fireEvent.click(screen.getByText('auth.nav.signout'));
        await waitFor(() => expect(signOut).toHaveBeenCalledTimes(1));
    });
});
