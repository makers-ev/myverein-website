'use client';

import { useState, useRef, useEffect, ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Check, ChevronDown, Menu, X, Globe } from 'lucide-react';

import { useLanguage } from '@/contexts/LanguageContext';
import { supportedLanguages, type Language } from '@/contexts/supportedLanguages';
import { docsUrl } from '@/lib/docs';
import { ThemeToggle } from '@/components/ThemeToggle';

export interface NavItem {
    name: string;
    href: string;
}

export interface HeaderProps {
    mainLinks: NavItem[];
    logo: ReactNode;
    guestNav?: ReactNode;
    mobileGuestNav?: ReactNode;
}

export function Navbar({
    mainLinks,
    logo,
    guestNav,
    mobileGuestNav,
}: HeaderProps) {
    const [isLangOpen, setIsLangOpen] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    const { language, setLanguage, t } = useLanguage();

    const langRef = useRef<HTMLDivElement>(null);
    const pathname = usePathname();

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            // Close Language Dropdown
            if (
                langRef.current &&
                !langRef.current.contains(event.target as Node)
            ) {
                setIsLangOpen(false);
            }
        }
        function handleEscape(event: KeyboardEvent) {
            if (event.key === 'Escape') setIsLangOpen(false);
        }
        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('keydown', handleEscape);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleEscape);
        };
    }, []);

    // Close menus on route change
    useEffect(() => {
        // Resets transient UI state (open menus) when a prop (the route) changes
        // -- the documented "adjusting state when a prop changes" exception.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setIsLangOpen(false);
        setIsMobileMenuOpen(false);
    }, [pathname]);

    // Helper to switch language and close menu
    const handleLanguageChange = (lang: Language) => {
        setLanguage(lang);
        setIsLangOpen(false);
    };

    return (
        <nav className="sticky top-0 z-50 w-full border-b border-hairline bg-background">
            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
                {/* --- LEFT: LOGO & NAV --- */}
                <div className="flex min-w-0 items-center gap-6 xl:gap-10">
                    <Link
                        href="/"
                        className="flex items-center gap-2 transition-opacity hover:opacity-80"
                    >
                        {logo}
                    </Link>

                    <div className="hidden lg:flex lg:gap-5 xl:gap-6">
                        {mainLinks.map((link) => {
                            const isActive = pathname === link.href;
                            return (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    className={`whitespace-nowrap text-sm font-medium transition-colors ${
                                        isActive
                                            ? 'text-primary-text'
                                            : 'text-muted-foreground hover:text-foreground'
                                    }`}
                                >
                                    {t(link.name)}
                                </Link>
                            );
                        })}
                        <a
                            href={docsUrl()}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={t('help.nav.label')}
                            className="whitespace-nowrap text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                        >
                            {t('help.nav')}
                        </a>
                    </div>
                </div>

                {/* --- RIGHT: THEME, LANGUAGE & GUEST NAV --- */}
                <div className="flex items-center gap-2">
                    {/* 0. THEME TOGGLE (always visible; color palette lives in Settings) */}
                    <ThemeToggle />

                    {/* 1. LANGUAGE DROPDOWN (Desktop) */}
                    <div className="relative hidden lg:block" ref={langRef}>
                        <button
                            onClick={() => setIsLangOpen(!isLangOpen)}
                            aria-expanded={isLangOpen}
                            aria-label={t('nav.language_label')}
                            className="flex min-h-11 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                        >
                            <Globe size={18} strokeWidth={1.5} aria-hidden="true" />
                            <span className="font-mono text-xs">{language.toUpperCase()}</span>
                            <ChevronDown
                                size={14}
                                strokeWidth={1.5}
                                className={`transition-transform ${
                                    isLangOpen ? 'rotate-180' : ''
                                }`}
                            />
                        </button>

                        {isLangOpen && (
                            <div className="animate-menu absolute right-0 mt-2 max-h-80 w-48 origin-top-right overflow-y-auto rounded-xl border border-control bg-card p-1.5 shadow-lg focus:outline-none">
                                <div className="flex flex-col gap-0.5">
                                    {supportedLanguages.map((lang) => (
                                        <button
                                            key={lang.id}
                                            onClick={() => handleLanguageChange(lang.id)}
                                            aria-pressed={language === lang.id}
                                            className={`flex min-h-9 items-center justify-between gap-2 rounded-lg px-3 py-1.5 text-sm transition-colors ${
                                                language === lang.id
                                                    ? 'bg-muted font-medium text-foreground'
                                                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                                            }`}
                                        >
                                            <span>{lang.nativeLabel}</span>
                                            {language === lang.id ? (
                                                <Check size={16} strokeWidth={1.5} aria-hidden="true" />
                                            ) : (
                                                <span className="font-mono text-xs text-muted-foreground">{lang.id.toUpperCase()}</span>
                                            )}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* 2. GUEST NAV (Desktop) */}
                    <div className="hidden lg:block">{guestNav}</div>

                    {/* Mobile Toggle Button */}
                    <button
                        className="flex min-h-11 min-w-11 items-center justify-center rounded-lg p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground lg:hidden"
                        aria-expanded={isMobileMenuOpen}
                        aria-label={t(isMobileMenuOpen ? 'shell.menu.close' : 'shell.menu.open')}
                        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                    >
                        {isMobileMenuOpen ? (
                            <X size={22} strokeWidth={1.5} />
                        ) : (
                            <Menu size={22} strokeWidth={1.5} />
                        )}
                    </button>
                </div>
            </div>

            {/* --- MOBILE NAVIGATION MENU --- */}
            {isMobileMenuOpen && (
                <div className="animate-menu max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain border-t border-hairline bg-background px-4 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-lg lg:hidden">
                    <div className="flex flex-col space-y-3">
                        {mainLinks.map((link) => (
                            <Link
                                key={link.href}
                                href={link.href}
                                className={`block rounded-lg px-3 py-2.5 text-base font-medium transition-colors ${
                                    pathname === link.href
                                        ? 'bg-primary-soft text-primary-soft-foreground'
                                        : 'text-muted-foreground hover:bg-muted'
                                }`}
                            >
                                {t(link.name)}
                            </Link>
                        ))}
                        <a
                            href={docsUrl()}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={t('help.nav.label')}
                            className="block rounded-lg px-3 py-2.5 text-base font-medium text-muted-foreground transition-colors hover:bg-muted"
                        >
                            {t('help.nav')}
                        </a>

                        {/* Mobile Language Selector */}
                        <div className="flex flex-col gap-2 px-3 py-2 border-t border-hairline mt-2 pt-3">
                            <span className="text-sm font-medium text-muted-foreground">
                                {t('nav.language_label')}
                            </span>
                            <div className="flex flex-wrap gap-2">
                                {supportedLanguages.map((lang) => (
                                    <button
                                        key={lang.id}
                                        onClick={() => handleLanguageChange(lang.id)}
                                        aria-pressed={language === lang.id}
                                        className={`flex min-h-11 items-center gap-2 rounded-lg border px-3 py-1 text-sm transition-colors ${
                                            language === lang.id
                                                ? 'border-foreground/30 bg-muted font-medium text-foreground'
                                                : 'border-control text-muted-foreground'
                                        }`}
                                    >
                                        {lang.nativeLabel}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Mobile Guest Buttons */}
                        {mobileGuestNav && (
                            <div className="mt-2 border-t border-hairline pt-4">
                                {mobileGuestNav}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </nav>
    );
}
