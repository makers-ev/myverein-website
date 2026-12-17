/** Schemes an association link may use. Club links: https, mailto, tel. */
const CLUB_LINK_SCHEMES = ['https:', 'mailto:', 'tel:'] as const;
/** Legacy location links may still be plain http. Never javascript:, data:, vbscript: or file:. */
const LEGACY_LINK_SCHEMES = ['https:', 'http:', 'mailto:', 'tel:'] as const;

/**
 * Scheme (lower case, with colon) of a URL string after stripping whitespace and control characters, which browsers ignore
 * inside a scheme (`"java\tscript:"` is still `javascript:`). `null` if there is no scheme.
 */
function schemeOf(url: string): string | null {
    const cleaned = url.replace(/[\u0000-\u0020\u007f-\u009f\u200b-\u200d\u2028\u2029\ufeff]/g, '');
    const match = /^([a-z][a-z0-9+.-]*):/i.exec(cleaned);
    return match ? `${match[1].toLowerCase()}:` : null;
}

/** `true` only for https:, mailto: and tel: addresses. Second line of defence behind the server's normalisation. */
export function isSafeLinkUrl(url: unknown): url is string {
    if (typeof url !== 'string') return false;
    const scheme = schemeOf(url);
    return scheme !== null && (CLUB_LINK_SCHEMES as readonly string[]).includes(scheme);
}

/** Like `isSafeLinkUrl` but additionally allows http: (old location links created before https was enforced). */
export function isSafeLegacyLinkUrl(url: unknown): url is string {
    if (typeof url !== 'string') return false;
    const scheme = schemeOf(url);
    return scheme !== null && (LEGACY_LINK_SCHEMES as readonly string[]).includes(scheme);
}

/** Short text under a link title: the host for https/http, the address for mailto:, the number for tel:. Empty if unparsable. */
export function linkDisplayHost(url: string): string {
    const trimmed = url.trim();
    const scheme = schemeOf(trimmed);
    if (scheme === 'mailto:') return trimmed.replace(/^mailto:/i, '').split('?')[0];
    if (scheme === 'tel:') return trimmed.replace(/^tel:/i, '');
    try {
        return new URL(trimmed).host.replace(/^www\./i, '');
    } catch {
        return '';
    }
}
