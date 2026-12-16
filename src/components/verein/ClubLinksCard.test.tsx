// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import ClubLinksCard from './ClubLinksCard';
import { ApiError } from '@/lib/api-client';

vi.mock('@/contexts/LanguageContext', () => ({
    useLanguage: () => ({ t: (k: string, p?: Record<string, unknown>) => (p ? `${k} ${JSON.stringify(p)}` : k), language: 'de' }),
}));
const apiFetch = vi.fn();
vi.mock('@/lib/api-client', async (orig) => {
    const actual = await orig<typeof import('@/lib/api-client')>();
    return { ...actual, apiFetch: (path: string, opts?: unknown) => apiFetch(path, opts) };
});

const row = (id: string, title: string, url: string, category = 'cloud') => ({ id, title, url, category, sortOrder: 0 });

beforeEach(() => {
    apiFetch.mockReset();
});
afterEach(cleanup);

describe('ClubLinksCard', () => {
    it('renders links with host, safe attributes and mailto/tel without target', async () => {
        apiFetch.mockResolvedValue({
            data: [row('1', 'Cloud', 'https://www.verein.de/cloud/s/x'), row('2', 'Mail', 'mailto:vorstand@verein.de', 'other'), row('3', 'Telefon', 'tel:+49611123456', 'other')],
        });
        render(<ClubLinksCard clubId="c1" canWrite={false} />);
        const cloud = await screen.findByRole('link', { name: /Cloud/ });
        expect(apiFetch).toHaveBeenCalledWith('/clubs/c1/links', undefined);
        expect(cloud.getAttribute('href')).toBe('https://www.verein.de/cloud/s/x');
        expect(cloud.getAttribute('target')).toBe('_blank');
        expect(cloud.getAttribute('rel')).toBe('noopener noreferrer nofollow');
        expect(within(cloud).getByText('verein.de')).not.toBeNull();
        const mail = screen.getByRole('link', { name: /Mail/ });
        expect(mail.getAttribute('target')).toBeNull();
        expect(within(mail).getByText('vorstand@verein.de')).not.toBeNull();
        expect(within(screen.getByRole('link', { name: /Telefon/ })).getByText('+49611123456')).not.toBeNull();
    });

    it('does not link an unsafe address', async () => {
        apiFetch.mockResolvedValue({ data: [row('1', 'Böse', 'java\tscript:alert(1)'), row('2', 'Gut', 'https://ok.de')] });
        render(<ClubLinksCard clubId="c1" canWrite={false} />);
        await screen.findByText('Böse');
        expect(screen.queryByRole('link', { name: /Böse/ })).toBeNull();
        expect(screen.getAllByRole('link')).toHaveLength(1);
    });

    it('hides the whole card for readers when empty, and shows a hint for writers', async () => {
        apiFetch.mockResolvedValue({ data: [] });
        const { container, rerender } = render(<ClubLinksCard clubId="c1" canWrite={false} />);
        await waitFor(() => expect(container.querySelector('section')).toBeNull());
        expect(screen.queryByText('clubLinks.title')).toBeNull();
        rerender(<ClubLinksCard clubId="c1" canWrite />);
        expect(await screen.findByText('clubLinks.empty.manage')).not.toBeNull();
        expect(screen.getByRole('button', { name: /clubLinks.new/ })).not.toBeNull();
    });

    it('shows no edit controls to readers but all of them to writers', async () => {
        apiFetch.mockResolvedValue({ data: [row('1', 'A', 'https://a.de'), row('2', 'B', 'https://b.de')] });
        const { rerender } = render(<ClubLinksCard clubId="c1" canWrite={false} />);
        await screen.findByText('A');
        expect(screen.queryByLabelText('clubLinks.edit')).toBeNull();
        expect(screen.queryByLabelText('clubLinks.delete')).toBeNull();
        expect(screen.queryByLabelText('clubLinks.moveUp')).toBeNull();
        expect(screen.queryByRole('button', { name: /clubLinks.new/ })).toBeNull();
        rerender(<ClubLinksCard clubId="c1" canWrite />);
        expect(screen.getAllByLabelText('clubLinks.edit')).toHaveLength(2);
        expect(screen.getAllByLabelText('clubLinks.moveDown')).toHaveLength(2);
    });

    it('shows an error state with retry', async () => {
        apiFetch.mockRejectedValueOnce(new ApiError(500, 'INTERNAL', 'x')).mockResolvedValueOnce({ data: [row('1', 'A', 'https://a.de')] });
        render(<ClubLinksCard clubId="c1" canWrite={false} />);
        const retry = await screen.findByRole('button');
        await userEvent.click(retry);
        expect(await screen.findByText('A')).not.toBeNull();
    });

    it('sends the new id order when moving down', async () => {
        apiFetch.mockImplementation((path: string, opts?: { method?: string }) => {
            if (opts?.method === 'PUT') return Promise.resolve({ ok: true });
            return Promise.resolve({ data: [row('1', 'A', 'https://a.de'), row('2', 'B', 'https://b.de'), row('3', 'C', 'https://c.de')] });
        });
        render(<ClubLinksCard clubId="c1" canWrite />);
        await screen.findByText('A');
        await userEvent.click(screen.getAllByLabelText('clubLinks.moveDown')[0]);
        await waitFor(() => expect(apiFetch).toHaveBeenCalledWith('/clubs/c1/links/order', { method: 'PUT', body: { ids: ['2', '1', '3'] } }));
        const items = screen.getAllByRole('listitem').map((li) => li.textContent);
        expect(items[0]).toContain('B');
    });

    it('shows the limit text when creating hits link_limit_reached', async () => {
        apiFetch.mockImplementation((path: string, opts?: { method?: string }) => {
            if (opts?.method === 'POST') return Promise.reject(new ApiError(409, 'CONFLICT', 'x', { code: 'link_limit_reached' }));
            return Promise.resolve({ data: [] });
        });
        render(<ClubLinksCard clubId="c1" canWrite />);
        await userEvent.click(await screen.findByRole('button', { name: /clubLinks.new/ }));
        await userEvent.type(screen.getByLabelText('clubLinks.field.title'), 'Cloud');
        await userEvent.type(screen.getByLabelText('clubLinks.field.url'), 'verein.de/cloud');
        await userEvent.click(screen.getByRole('button', { name: 'clubLinks.save' }));
        expect(await screen.findByText('clubLinks.err.limit')).not.toBeNull();
    });

    it('shows the invalid-address text on 422', async () => {
        apiFetch.mockImplementation((path: string, opts?: { method?: string }) => {
            if (opts?.method === 'POST') return Promise.reject(new ApiError(422, 'VALIDATION', 'x'));
            return Promise.resolve({ data: [] });
        });
        render(<ClubLinksCard clubId="c1" canWrite />);
        await userEvent.click(await screen.findByRole('button', { name: /clubLinks.new/ }));
        await userEvent.type(screen.getByLabelText('clubLinks.field.title'), 'X');
        await userEvent.type(screen.getByLabelText('clubLinks.field.url'), 'javascript:1');
        await userEvent.click(screen.getByRole('button', { name: 'clubLinks.save' }));
        expect(await screen.findByText('clubLinks.err.invalid')).not.toBeNull();
    });
});
