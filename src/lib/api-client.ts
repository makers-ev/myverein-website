import { authClient, backendUrl } from '@/lib/auth-client';

/** Fired on `window` when a write was refused with `403 DPA_REQUIRED` (processor agreement not accepted in time). */
export const DPA_REQUIRED_EVENT = 'myverein:dpa-required';
/** A club route answered `403 CLUB_SUSPENDED` (platform suspension); `detail.note` is the text the platform wants members to see. */
export const CLUB_SUSPENDED_EVENT = 'myverein:club-suspended';

export function isClubSuspended(err: unknown): boolean {
    return err instanceof ApiError && err.status === 403 && (err.code === 'CLUB_SUSPENDED' || (err.details as { code?: unknown } | undefined)?.code === 'club_suspended');
}

/** `403 CLUB_DELETION_PENDING`: the club is in the deletion grace period, every club write is refused (Wave 18). */
export const CLUB_DELETION_PENDING_CODE = 'CLUB_DELETION_PENDING';

/**
 * Writes that stay possible while the club is read-only: cancelling the deletion and the archive export, data-subject rights and the
 * own data export / erasure, the member's exit request, own read markers and notification settings, Better Auth. Everything else is a club write.
 */
const WRITE_LOCK_EXEMPT = [
    /^\/clubs\/[^/?]+\/(deletion|archive-export)(\/|\?|$)/,
    /^\/club-exit-requests(\/|\?|$)/,
    /^\/data-subject-requests(\/|\?|$)/,
    /^\/club-members\/[^/?]+\/(erasure|erasure-request|data-export|data-requests)(\/|\?|$)/,
    /^\/club-inbox\/[^/?]+\/read(\?|$)/,
    /^\/notification-preferences(\/|\?|$)/,
    /^(\/api)?\/auth(\/|$)/,
];

/** Pure: may this request go out while the club is read-only? Reads always may; writes only to the exempt endpoints. */
export function isWriteLockExempt(method: string | undefined, path: string): boolean {
    if (!method || method.toUpperCase() === 'GET') return true;
    return WRITE_LOCK_EXEMPT.some((re) => re.test(path));
}

let writeLocked = false;
/** Set by `ReadOnlyGuard` while the active club is read-only: `apiFetch` then refuses writes without a network call (the backend stays the authority). */
export function setWriteLock(locked: boolean): void {
    writeLocked = locked;
}

/** The same lock for upload paths that bypass `apiFetch` (XHR multipart): true while the club is read-only. */
export function isWriteLocked(): boolean {
    return writeLocked;
}

/** The friendly refusal `apiFetch` throws for a locked write. */
export function clubReadOnlyError(): ApiError {
    return new ApiError(403, CLUB_DELETION_PENDING_CODE, 'The club is read-only while its deletion is pending');
}

/** Mirrors the backend's `AppError`/`ErrorCode` shape (src/lib/errors.ts). */
export class ApiError extends Error {
    readonly status: number;
    readonly code: string;
    readonly details?: unknown;

    constructor(status: number, code: string, message: string, details?: unknown) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
        this.code = code;
        this.details = details;
    }
}

interface ApiFetchOptions {
    method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
    body?: unknown;
    /** Server Component calls need the incoming request's cookie forwarded explicitly, see below. */
    cookie?: string;
    /** Aborts the request (superseded search, unmount). */
    signal?: AbortSignal;
}

/**
 * Typed wrapper around `authClient.$fetch`, mirrors myverein-mobile's
 * `src/lib/api.ts` (same two rules: absolute URL via `${backendUrl}${path}`
 * since `authClient` resolves relative paths against `/api/auth`, not the
 * backend root; error message at `error.error.message`/`error.message`).
 *
 * A Server Component's `authClient.$fetch` call is a fresh outgoing request
 * from the Next.js server, not the browser -- it carries no cookie
 * automatically. Pass the incoming request's `Cookie` header explicitly via
 * `cookie` in that case (see `(protected)/layout.tsx` for where to read it
 * from `headers()`); a Client Component omits `cookie` and relies on the
 * browser sending it.
 */
/** Plain `JSON.parse` (no Date revival); an empty body is `null` like better-fetch's own parser. */
export function parseJsonPlain(text: string): unknown {
    return text === '' ? null : JSON.parse(text);
}

/**
 * General assembly data (ballots, elections, minutes, invitations with delivery proof, voting roll, proxies, quorum, attendance), term lists, the statute parameters,
 * event attendance, registrations (answers, guests), helper plans, rides, time tracking, applicant drafts, uploads, the board's application review, the form editor, custom fields and exit requests carry personal data and change between requests: the browser
 * must never answer them from its HTTP cache (the backend's `Cache-Control` is set separately and is not relied upon here).
 */
export function cachePolicyFor(path: string): RequestCache | undefined {
    // Form definitions (drafts hold unpublished wording), custom field definitions/values, the module catalog (`/member-fields/catalog`) and the credential overview (`/club-members/credentials`) (may be sensitive) and exit requests with answers.
    return /^\/(form-submissions|club-forms|club-applications|forms|member-fields|club-exit-requests|absences|calendar-feeds|my-wards|guardian|consent-purposes|consents|audit-log|data-subject-requests|retention-policies|club-privacy-notices|clubs\/[^/?]+\/(privacy-notice|setup)|dpa|ballots|elections|club-roles|documents|member-documents|document-generation|acknowledgements|member-cards|club-storage|sponsors|club-public-profile|club-leads|external-access|club-stats\/association-report|club-settings\/(assembly|branding)|admin\/(dpa-versions|dpa-acceptances|retention-runs))(\/|\?|$)/.test(path) || /^\/meetings\/[^/?]+\/(minutes|invitations|voting-roll|proxies|quorum|agenda-items|attendance|online|resolutions)(\/|\?|$)/.test(path) || /^\/meetings(\/[^/?]+)?(\?|$)/.test(path) || /^\/club-members\/[^/?]+\/(consents|guardians|visibility|data-export|data-requests|erasure|erasure-request|legal-hold|privacy-notice|privacy-notice-sent|card(\.pdf)?)(\/|\?|$)/.test(path) || /^\/club-members\/[^/?]+\/custom-fields(\/|\?|$)/.test(path) || /^\/club-members\/credentials(\/|\?|$)/.test(path) || /^\/club-members\/me\/children(\/|\?|$)/.test(path) || /^\/events\/[^/?]+\/(attendance|registrations?|rsvp|helpers|rides|public-link)(\.csv)?(\/|\?|$)/.test(path) || /^\/events\/availability-hints(\?|$)/.test(path) || /^\/(attendance|time-entries|rate-cards|time-report|public)(\/|\?|$|\.)/.test(path)
        ? 'no-store'
        : undefined;
}

export async function apiFetch<T>(path: string, options: ApiFetchOptions = {}): Promise<T> {
    // Safety net behind the disabled controls: same friendly error the backend would answer, no request.
    if (writeLocked && !isWriteLockExempt(options.method, path)) throw clubReadOnlyError();
    const { data, error } = await authClient.$fetch<T>(`${backendUrl}${path}`, {
        method: options.method ?? 'GET',
        body: options.body,
        ...(options.signal ? { signal: options.signal } : {}),
        // better-fetch's default parser revives ISO date strings into Date objects; all date helpers (and the types)
        // expect the strings the backend sent, so parse plain.
        jsonParser: parseJsonPlain,
        ...(cachePolicyFor(path) ? { cache: cachePolicyFor(path) } : {}),
        ...(options.cookie ? { headers: { cookie: options.cookie } } : {}),
    });

    if (error) {
        // The Hono backend answers `{ error: { code, message, details? } }` (AppError.toJSON), Better Auth's own
        // routes answer flat `{ code, message }` -- read the nested form first so `code`/`details` (e.g. the
        // `allowed` list of a 409 status change) are not lost.
        const body = error as { code?: string; message?: string; details?: unknown; error?: unknown };
        const nested = body.error && typeof body.error === 'object' ? (body.error as { code?: string; message?: string; details?: unknown }) : null;
        const apiError = new ApiError(
            error.status,
            nested?.code ?? body.code ?? 'UNKNOWN',
            // Tolerates the flat `{ error: string, code }` shape too.
            nested?.message ?? (typeof body.error === 'string' ? body.error : undefined) ?? body.message ?? 'Request failed',
            nested?.details ?? body.details,
        );
        // Wave 10: the DPA gate locks writes of the whole club; every screen hears about it (see DpaRequiredNotice).
        if (apiError.status === 403 && apiError.code === 'DPA_REQUIRED' && typeof window !== 'undefined') window.dispatchEvent(new CustomEvent(DPA_REQUIRED_EVENT));
        if (isClubSuspended(apiError) && typeof window !== 'undefined') {
            const note = (apiError.details as { note?: unknown } | undefined)?.note;
            window.dispatchEvent(new CustomEvent(CLUB_SUSPENDED_EVENT, { detail: { note: typeof note === 'string' && note.trim() ? note : null } }));
        }
        throw apiError;
    }

    return data as T;
}
