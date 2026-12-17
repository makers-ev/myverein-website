import { describe, expect, it } from 'vitest';

import { isSafeLegacyLinkUrl, isSafeLinkUrl, linkDisplayHost } from './safeLinkUrl';

describe('isSafeLinkUrl', () => {
    it.each(['https://verein.de/cloud', 'HTTPS://verein.de', 'mailto:vorstand@verein.de', 'tel:+49611123456', '  https://x.de  '])('allows %s', (u) => {
        expect(isSafeLinkUrl(u)).toBe(true);
    });
    it.each(['javascript:alert(1)', 'JaVaScRiPt:alert(1)', ' java\tscript:alert(1)', 'java\nscript:alert(1)', '\u0001javascript:x', 'data:text/html,<b>', 'vbscript:x', 'file:///etc/passwd', 'http://verein.de', '//evil.de', 'verein.de', '', 'ftp://x'])(
        'rejects %j',
        (u) => {
            expect(isSafeLinkUrl(u)).toBe(false);
        },
    );
    it('rejects non-strings', () => {
        expect(isSafeLinkUrl(null)).toBe(false);
        expect(isSafeLinkUrl(undefined)).toBe(false);
        expect(isSafeLinkUrl(5)).toBe(false);
    });
});

describe('isSafeLegacyLinkUrl', () => {
    it('additionally allows http but never script schemes', () => {
        expect(isSafeLegacyLinkUrl('http://verein.de')).toBe(true);
        expect(isSafeLegacyLinkUrl('https://verein.de')).toBe(true);
        expect(isSafeLegacyLinkUrl('java\tscript:alert(1)')).toBe(false);
        expect(isSafeLegacyLinkUrl('data:text/html,x')).toBe(false);
        expect(isSafeLegacyLinkUrl('vbscript:x')).toBe(false);
        expect(isSafeLegacyLinkUrl('file:///x')).toBe(false);
    });
});

describe('linkDisplayHost', () => {
    it('shows host, address or number', () => {
        expect(linkDisplayHost('https://www.verein.de/cloud/s/abc')).toBe('verein.de');
        expect(linkDisplayHost('mailto:vorstand@verein.de?subject=x')).toBe('vorstand@verein.de');
        expect(linkDisplayHost('tel:+49611123456')).toBe('+49611123456');
        expect(linkDisplayHost('kaputt')).toBe('');
    });
});
