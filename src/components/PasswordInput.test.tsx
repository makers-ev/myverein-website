// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';

import { PasswordInput } from './PasswordInput';

vi.mock('@/contexts/LanguageContext', () => ({ useLanguage: () => ({ t: (k: string) => k }) }));

afterEach(cleanup);

describe('PasswordInput', () => {
    it('hides the password by default and toggles with the eye button', () => {
        render(<PasswordInput aria-label="pw" defaultValue="secret" />);
        const input = screen.getByLabelText('pw') as HTMLInputElement;
        expect(input.type).toBe('password');

        const show = screen.getByRole('button', { name: 'auth.password.show' });
        expect(show.getAttribute('aria-pressed')).toBe('false');
        fireEvent.click(show);
        expect(input.type).toBe('text');

        const hide = screen.getByRole('button', { name: 'auth.password.hide' });
        expect(hide.getAttribute('aria-pressed')).toBe('true');
        fireEvent.click(hide);
        expect(input.type).toBe('password');
    });
});
