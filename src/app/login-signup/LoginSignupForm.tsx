'use client';

import { useState, FormEvent, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

import { authClient, siteUrl } from '@/lib/auth-client';
import { useLanguage } from '@/contexts/LanguageContext';
import { TwoFactorPrompt } from '@/features/auth/components/TwoFactorPrompt';
import { EmailVerificationPrompt } from '@/features/auth/components/EmailVerificationPrompt';
import { ForgotPasswordPrompt } from '@/features/auth/components/ForgotPasswordPrompt';
import { resolveCallbackUrl, verifyEmailCallback } from '@/lib/resolveCallbackUrl';
import { postLoginTarget } from '@/lib/familie';

import { PasswordInput } from '@/components/PasswordInput';

type Mode = 'sign-in' | 'sign-up';

function LoginSignupFormInner() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { t } = useLanguage();

    const callbackUrl = resolveCallbackUrl(searchParams.get('callbackUrl'));
    const hasExplicitTarget = searchParams.get('callbackUrl') !== null;

    // Without an explicit target a guardian-only account (no club, at least one ward) lands in /familie (Wave 10 W3).
    async function goAfterLogin() {
        router.push(hasExplicitTarget ? callbackUrl : await postLoginTarget(callbackUrl));
    }

    const [mode, setMode] = useState<Mode>('sign-in');
    const [showForgotPassword, setShowForgotPassword] = useState(false);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [needsTwoFactor, setNeedsTwoFactor] = useState(false);
    const [needsEmailVerification, setNeedsEmailVerification] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const passwordsMismatch = confirmPassword !== '' && password !== confirmPassword;
    const signUpBlocked = mode === 'sign-up' && password !== confirmPassword;

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setError(null);
        setIsSubmitting(true);

        if (mode === 'sign-in') {
            const { data, error: signInError } = await authClient.signIn.email({
                email,
                password,
            });

            setIsSubmitting(false);

            if (signInError) {
                setError(signInError.message ?? t('auth.error.signin'));
                return;
            }

            // The twoFactor() plugin short-circuits normal sign-in and returns
            // `twoFactorRedirect: true` instead of a session when the account
            // has 2FA enabled.
            if (data && 'twoFactorRedirect' in data && data.twoFactorRedirect) {
                setNeedsTwoFactor(true);
                return;
            }

            await goAfterLogin();
            return;
        }

        if (password !== confirmPassword) {
            setIsSubmitting(false);
            return;
        }

        const { error: signUpError } = await authClient.signUp.email({
            name,
            email,
            password,
            callbackURL: verifyEmailCallback(siteUrl, callbackUrl),
        });

        setIsSubmitting(false);

        if (signUpError) {
            setError(signUpError.message ?? t('auth.error.signup'));
            return;
        }

        setNeedsEmailVerification(true);
    }

    if (needsTwoFactor) {
        return (
            <TwoFactorPrompt
                onVerified={() => void goAfterLogin()}
                onCancel={() => setNeedsTwoFactor(false)}
            />
        );
    }

    if (needsEmailVerification) {
        return (
            <EmailVerificationPrompt
                email={email}
                callbackUrl={callbackUrl}
                onBackToLogin={() => {
                    setNeedsEmailVerification(false);
                    setMode('sign-in');
                    setConfirmPassword('');
                }}
            />
        );
    }

    if (showForgotPassword) {
        return (
            <ForgotPasswordPrompt
                onBackToLogin={() => {
                    setShowForgotPassword(false);
                    setError(null);
                }}
            />
        );
    }

    return (
        <>
            <div className="text-center mb-8">
                <h2 className="text-3xl font-semibold text-foreground">
                    {mode === 'sign-in' ? t('auth.signin.title') : t('auth.signup.title')}
                </h2>
                <p className="mt-2 text-sm text-muted-foreground">
                    {mode === 'sign-in' ? t('auth.signin.subtitle') : t('auth.signup.subtitle')}
                </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
                {mode === 'sign-up' && (
                    <div>
                        <label htmlFor="name" className="block text-sm font-medium text-foreground">
                            {t('auth.field.name')}
                        </label>
                        <input
                            id="name"
                            name="name"
                            type="text"
                            autoComplete="name"
                            required
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="mt-1 block w-full min-h-11 rounded-lg border border-control bg-background px-3 py-2 text-foreground transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25"
                        />
                    </div>
                )}

                <div>
                    <label htmlFor="email" className="block text-sm font-medium text-foreground">
                        {t('auth.field.email')}
                    </label>
                    <input
                        id="email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="mt-1 block w-full min-h-11 rounded-lg border border-control bg-background px-3 py-2 text-foreground transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25"
                    />
                </div>

                <div>
                    <label htmlFor="password" className="block text-sm font-medium text-foreground">
                        {t('auth.field.password')}
                    </label>
                    <PasswordInput
                        id="password"
                        name="password"
                        autoComplete={mode === 'sign-in' ? 'current-password' : 'new-password'}
                        required
                        minLength={8}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                </div>

                {mode === 'sign-up' && (
                    <div>
                        <label htmlFor="confirmPassword" className="block text-sm font-medium text-foreground">
                            {t('auth.field.confirmPassword')}
                        </label>
                        <PasswordInput
                            id="confirmPassword"
                            name="confirmPassword"
                            autoComplete="new-password"
                            required
                            minLength={8}
                            aria-invalid={passwordsMismatch}
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                        />
                        {passwordsMismatch && (
                            <p className="mt-1 text-sm text-destructive" role="alert">
                                {t('auth.password.mismatch')}
                            </p>
                        )}
                    </div>
                )}

                {error && <p className="text-sm text-destructive">{error}</p>}

                <button
                    type="submit"
                    disabled={isSubmitting || signUpBlocked}
                    className="w-full min-h-11 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-[filter,transform] hover:brightness-110 active:scale-[0.98] disabled:opacity-50"
                >
                    {isSubmitting
                        ? t('auth.submit.pending')
                        : mode === 'sign-in'
                          ? t('auth.submit.signin')
                          : t('auth.submit.signup')}
                </button>
            </form>

            <p className="mt-6 text-center text-sm text-muted-foreground">
                {mode === 'sign-in' ? (
                    <>
                        {t('auth.toggle.noAccount')}{' '}
                        <button
                            type="button"
                            onClick={() => {
                                setMode('sign-up');
                                setConfirmPassword('');
                                setError(null);
                            }}
                            className="font-medium text-primary-text underline-offset-4 hover:underline"
                        >
                            {t('auth.toggle.signup')}
                        </button>
                    </>
                ) : (
                    <>
                        {t('auth.toggle.haveAccount')}{' '}
                        <button
                            type="button"
                            onClick={() => {
                                setMode('sign-in');
                                setConfirmPassword('');
                                setError(null);
                            }}
                            className="font-medium text-primary-text underline-offset-4 hover:underline"
                        >
                            {t('auth.toggle.signin')}
                        </button>
                    </>
                )}
            </p>

            {mode === 'sign-in' && (
                <p className="mt-3 text-center">
                    <button
                        type="button"
                        onClick={() => {
                            setShowForgotPassword(true);
                            setError(null);
                        }}
                        className="text-xs font-medium text-muted-foreground underline hover:text-primary-text transition-colors"
                    >
                        {t('auth.forgotPassword.link')}
                    </button>
                </p>
            )}
        </>
    );
}

export function LoginSignupForm() {
    return (
        <Suspense fallback={null}>
            <LoginSignupFormInner />
        </Suspense>
    );
}
