'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { CheckCircleIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline';

import { useLanguage } from '@/contexts/LanguageContext';
import { ApiError, apiFetch, isClubSuspended } from '@/lib/api-client';
import { authClient } from '@/lib/auth-client';
import { formatDate, memberErrorKey } from '@/lib/clubMembers';
import {
    acceptedNoticeKey,
    classifyAcceptError,
    clearInviteToken,
    INVALID_INVITE_LINK,
    type InviteAccepted,
    type InvitePreview,
    resolveInviteToken,
    resolveLostAccept,
    shouldAutoRedirectToLogin,
    type TokenStore,
} from '@/lib/memberLifecycle';

const RETURN_PATH = '/einladung';
const LOGIN_PATH = `/login-signup?callbackUrl=${encodeURIComponent(RETURN_PATH)}`;

/** sessionStorage (this tab) and localStorage (survives the verification e-mail opened in a new tab; 24 h expiry). */
function inviteStores(): TokenStore[] {
    const stores: TokenStore[] = [window.sessionStorage];
    try {
        stores.push(window.localStorage);
    } catch {
        // localStorage blocked: the tab-local copy still works.
    }
    return stores;
}

const buttonClass =
    'block min-h-11 w-full rounded-lg bg-primary px-5 py-3 text-center text-sm font-medium text-primary-foreground transition-[filter,transform] hover:brightness-110 active:scale-[0.98] disabled:opacity-50';
const secondaryClass = 'block w-full rounded-lg border border-control px-5 py-3 text-center text-sm font-medium text-foreground hover:bg-muted disabled:opacity-50';

type View =
    | { kind: 'init' }
    | { kind: 'noToken' }
    | { kind: 'redirecting' }
    | { kind: 'loginNeeded' }
    | { kind: 'loading' }
    | { kind: 'invalid' }
    | { kind: 'error'; textKey: string }
    | { kind: 'preview'; preview: InvitePreview }
    | { kind: 'done'; textKey: string; club: string };

function Shell({ children, status }: { children: React.ReactNode; status?: 'ok' | 'warn' }) {
    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
            <div className="w-full max-w-md overflow-hidden rounded-2xl bg-card p-8 shadow-xl">
                <div className="flex flex-col items-center text-center">
                    {status === 'ok' && (
                        <div className="mb-6 rounded-full bg-success-soft p-4">
                            <CheckCircleIcon className="h-12 w-12 text-success" aria-hidden="true" />
                        </div>
                    )}
                    {status === 'warn' && (
                        <div className="mb-6 rounded-full bg-destructive-soft p-4">
                            <ExclamationTriangleIcon className="h-12 w-12 text-destructive" aria-hidden="true" />
                        </div>
                    )}
                    {children}
                </div>
            </div>
        </div>
    );
}

/**
 * Invitation landing page. The token is read from the query string once, kept only in `sessionStorage` (so it survives
 * the login round trip) and removed from the visible URL right away (`history.replaceState`) -- it must not stay in the
 * address bar, the browser history or later Referer headers. The login callback is the token-less `/einladung`.
 */
export default function InvitationContent() {
    const { t, language } = useLanguage();
    const router = useRouter();
    const { data: session, isPending } = authClient.useSession();
    const [token, setToken] = useState<string | null | undefined>(undefined);
    // Outcome of the preview request; everything before that is derived below.
    const [result, setResult] = useState<View | null>(null);
    const [accepting, setAccepting] = useState(false);
    const [acceptError, setAcceptError] = useState<{ text: string; conflictKeys: string[]; retry: boolean } | null>(null);
    const [reload, setReload] = useState(0);
    const mounted = useRef(true);
    const errorRef = useRef<HTMLDivElement>(null);
    useEffect(() => {
        mounted.current = true;
        return () => {
            mounted.current = false;
        };
    }, []);
    useEffect(() => {
        if (acceptError) errorRef.current?.focus();
    }, [acceptError]);

    useEffect(() => {
        const found = resolveInviteToken(window.location.search, inviteStores());
        if (window.location.search) window.history.replaceState(null, '', RETURN_PATH);
        // A broken link must not leave an older stashed invitation behind for the login round trip.
        if (found === INVALID_INVITE_LINK) clearInviteToken(inviteStores());
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setToken(found);
    }, []);

    // `useSession` can still be empty right after the login redirect. Before sending the visitor to the login again,
    // ask the backend once; the redirect itself happens at most once a minute (no /einladung <-> login loop).
    const [fallback, setFallback] = useState<{ email: string } | 'none' | null>(null);
    const sessionSignedIn = !!session;
    const ready = token !== undefined && !isPending;
    useEffect(() => {
        if (!ready || token === null || token === INVALID_INVITE_LINK || sessionSignedIn) return;
        let cancelled = false;
        authClient
            .getSession()
            .then(({ data }) => {
                if (cancelled) return;
                if (data) setFallback({ email: data.user.email });
                else if (shouldAutoRedirectToLogin(window.sessionStorage)) router.replace(LOGIN_PATH);
                else setFallback('none');
            })
            .catch(() => {
                if (!cancelled) setFallback('none');
            });
        return () => {
            cancelled = true;
        };
    }, [ready, token, sessionSignedIn, router]);

    const signedIn = sessionSignedIn || (fallback !== null && fallback !== 'none');
    const accountEmail = session?.user.email ?? (fallback && fallback !== 'none' ? fallback.email : '');

    useEffect(() => {
        if (!ready || token === null || token === INVALID_INVITE_LINK || !signedIn) return;
        let cancelled = false;
        apiFetch<{ data: InvitePreview }>('/club-members/invites/preview', { method: 'POST', body: { token } })
            .then((res) => {
                if (!cancelled) setResult({ kind: 'preview', preview: res.data });
            })
            .catch((err: unknown) => {
                if (cancelled) return;
                // 404 = unknown, expired or used (indistinguishable); 422 = malformed token.
                if (err instanceof ApiError && (err.status === 404 || err.status === 422)) {
                    clearInviteToken(inviteStores());
                    setResult({ kind: 'invalid' });
                } else if (err instanceof ApiError && err.status === 429) {
                    setResult({ kind: 'error', textKey: 'verein.invite.err.rateLimit' });
                } else if (isClubSuspended(err)) {
                    // Platform suspension: the invitation stays valid, the club is just paused.
                    setResult({ kind: 'error', textKey: 'err.clubSuspended' });
                } else if (err instanceof ApiError && err.status === 403) {
                    // Typically an unverified e-mail address: the token stays, the visitor can come back after verifying.
                    setResult({ kind: 'error', textKey: 'verein.invite.err.unverified' });
                } else {
                    setResult({ kind: 'error', textKey: memberErrorKey(err) });
                }
            });
        return () => {
            cancelled = true;
        };
    }, [ready, token, signedIn, reload]);

    let view: View;
    if (!ready) view = { kind: 'init' };
    else if (token === null) view = { kind: 'noToken' };
    else if (token === INVALID_INVITE_LINK) view = { kind: 'invalid' };
    else if (!signedIn) view = fallback === 'none' ? { kind: 'loginNeeded' } : { kind: 'redirecting' };
    else view = result ?? { kind: 'loading' };

    const clubId = result?.kind === 'preview' ? result.preview.clubId : '';
    const clubName = result?.kind === 'preview' ? (result.preview.clubName ?? '—') : '—';

    const accept = useCallback(async () => {
        if (!token) return;
        setAccepting(true);
        setAcceptError(null);
        try {
            const res = await apiFetch<{ data: InviteAccepted }>('/club-members/invites/accept', { method: 'POST', body: { token } });
            clearInviteToken(inviteStores());
            // The kept member row can differ from the one the page knew (merge): re-read the own membership. Best effort,
            // the account is linked either way.
            if (res.data.clubId) await apiFetch(`/club-members/me?clubId=${encodeURIComponent(res.data.clubId)}`).catch(() => undefined);
            if (!mounted.current) return;
            setResult({ kind: 'done', textKey: acceptedNoticeKey(res.data), club: res.data.clubName ?? '—' });
        } catch (err) {
            if (!mounted.current) return;
            const failure = classifyAcceptError(err, memberErrorKey);
            if (failure.kind === 'invalid') {
                // 404 can also be a lost answer / double submit of an accept that worked: check the own membership.
                const outcome = await resolveLostAccept(() => apiFetch(`/club-members/me?clubId=${encodeURIComponent(clubId)}`));
                if (!mounted.current) return;
                clearInviteToken(inviteStores());
                if (outcome === 'linked') setResult({ kind: 'done', textKey: 'verein.invite.done.alreadyLinked', club: clubName });
                else setResult({ kind: 'invalid' });
            } else {
                // The token stays on purpose: after merge_conflict the invitation is still valid.
                setAcceptError({ text: t(failure.textKey), conflictKeys: failure.conflictKeys, retry: failure.retry });
            }
        } finally {
            if (mounted.current) setAccepting(false);
        }
    }, [token, t, clubId, clubName]);

    async function switchAccount() {
        // The token stays (24 h expiry) so the invited account can pick the invitation up after signing in.
        await authClient.signOut();
        router.replace(LOGIN_PATH);
    }

    switch (view.kind) {
        case 'init':
        case 'redirecting':
        case 'loading':
            return (
                <Shell>
                    <h1 className="mb-2 text-2xl font-bold text-card-foreground">{t('verein.invite.title')}</h1>
                    <p role="status" className="text-sm text-muted-foreground">
                        {view.kind === 'redirecting' ? t('verein.invite.redirecting') : t('verein.invite.loading')}
                    </p>
                </Shell>
            );
        case 'loginNeeded':
            return (
                <Shell>
                    <h1 className="mb-2 text-2xl font-bold text-card-foreground">{t('verein.invite.title')}</h1>
                    <p className="mb-6 text-sm text-muted-foreground">{t('verein.invite.loginNeeded')}</p>
                    <Link href={LOGIN_PATH} className={buttonClass}>
                        {t('verein.invite.login')}
                    </Link>
                </Shell>
            );
        case 'noToken':
            return (
                <Shell status="warn">
                    <h1 className="mb-2 text-2xl font-bold text-card-foreground">{t('verein.invite.noToken.title')}</h1>
                    <p className="mb-6 text-sm text-muted-foreground">{t('verein.invite.noToken.body')}</p>
                    <Link href="/" className={secondaryClass}>
                        {t('verein.invite.home')}
                    </Link>
                </Shell>
            );
        case 'invalid':
            return (
                <Shell status="warn">
                    <h1 className="mb-2 text-2xl font-bold text-card-foreground">{t('verein.invite.invalid.title')}</h1>
                    <p className="mb-6 text-sm text-muted-foreground">{t('verein.invite.invalid.body')}</p>
                    <Link href="/verein" className={secondaryClass}>
                        {t('verein.invite.toClub')}
                    </Link>
                </Shell>
            );
        case 'error':
            return (
                <Shell status="warn">
                    <h1 className="mb-2 text-2xl font-bold text-card-foreground">{t('verein.invite.error.title')}</h1>
                    <p role="alert" className="mb-6 text-sm text-muted-foreground">
                        {t(view.textKey)}
                    </p>
                    <button type="button" onClick={() => {
                            setResult(null);
                            setReload((n) => n + 1);
                        }} className={buttonClass}>
                        {t('verein.common.retry')}
                    </button>
                </Shell>
            );
        case 'done':
            return (
                <Shell status="ok">
                    <h1 className="mb-2 text-2xl font-bold text-card-foreground">{t('verein.invite.done.title')}</h1>
                    <p className="mb-6 text-sm text-muted-foreground">{t(view.textKey, { club: view.club })}</p>
                    <Link href="/verein" className={buttonClass}>
                        {t('verein.invite.toClub')}
                    </Link>
                </Shell>
            );
        case 'preview': {
            const { preview } = view;
            return (
                <Shell>
                    <h1 className="mb-2 text-2xl font-bold text-card-foreground">{t('verein.invite.title')}</h1>
                    <p className="mb-5 text-sm text-muted-foreground">{t('verein.invite.intro', { club: preview.clubName ?? '—' })}</p>
                    <dl className="mb-5 w-full space-y-2 rounded-lg border border-border p-4 text-left text-sm">
                        <div className="flex justify-between gap-3">
                            <dt className="text-muted-foreground">{t('verein.invite.club')}</dt>
                            <dd className="font-medium text-foreground">{preview.clubName ?? '—'}</dd>
                        </div>
                        <div className="flex justify-between gap-3">
                            <dt className="text-muted-foreground">{t('verein.invite.member')}</dt>
                            <dd className="font-medium text-foreground">{preview.memberName ?? '—'}</dd>
                        </div>
                        <div className="flex justify-between gap-3">
                            <dt className="text-muted-foreground">{t('verein.invite.invitedEmail')}</dt>
                            <dd className="font-medium text-foreground">{preview.invitedEmail}</dd>
                        </div>
                        <div className="flex justify-between gap-3">
                            <dt className="text-muted-foreground">{t('verein.invite.validUntil')}</dt>
                            <dd className="font-medium text-foreground">{formatDate(preview.expiresAt, language)}</dd>
                        </div>
                    </dl>

                    {preview.emailMatches ? (
                        <>
                            <p className="mb-4 text-xs text-muted-foreground">{t('verein.invite.accept.hint', { email: accountEmail })}</p>
                            <button data-write type="button" onClick={() => void accept()} disabled={accepting} className={buttonClass}>
                                {t('verein.invite.accept')}
                            </button>
                        </>
                    ) : (
                        <div role="alert" className="w-full space-y-3 text-left">
                            <p className="rounded-lg border border-warning/40 bg-warning-soft p-3 text-sm text-foreground">
                                {t('verein.invite.mismatch', { email: accountEmail, invited: preview.invitedEmail })}
                            </p>
                            <button type="button" onClick={() => void switchAccount()} className={buttonClass}>
                                {t('verein.invite.switchAccount')}
                            </button>
                        </div>
                    )}
                    {acceptError && (
                        <div ref={errorRef} tabIndex={-1} role="alert" className="mt-4 w-full space-y-2 text-left text-sm outline-none">
                            <p className="text-destructive">{acceptError.text}</p>
                            {acceptError.conflictKeys.length > 0 && (
                                <div className="text-muted-foreground">
                                    <p>{t('verein.invite.conflict.intro')}</p>
                                    <ul className="mt-1 list-disc space-y-0.5 pl-5">
                                        {acceptError.conflictKeys.map((key) => (
                                            <li key={key}>{t(key)}</li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                            {acceptError.retry && (
                                <button data-write type="button" onClick={() => void accept()} disabled={accepting} className={secondaryClass}>
                                    {t('verein.invite.retryAccept')}
                                </button>
                            )}
                        </div>
                    )}
                </Shell>
            );
        }
    }
}
