'use client';

import { useCallback, useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import Link from 'next/link';
import { ArrowRight, Check, ChevronDown, Monitor, MonitorSmartphone, Smartphone } from 'lucide-react';

import Reveal from '@/components/Reveal';
import { Marker } from '@/components/marketing/Sketch';
import { useLanguage } from '@/contexts/LanguageContext';
import { localizeDeEn } from '@/contexts/supportedLanguages';

import { FEATURE_GROUPS, NEW_HIGHLIGHTS, type BuiltFeature, type BuiltPlatform } from './builtFeaturesData';
import { PLATFORM_FILTERS, countFeatures, featurePlatform, filterGroups, idFromHash, pickActiveGroup, type PlatformFilter } from './featuresFilter';

const PLATFORM_ICONS: Record<BuiltPlatform, typeof Monitor> = {
    web: Monitor,
    app: Smartphone,
    both: MonitorSmartphone,
};

/** Navbar (4rem) plus the sticky anchor bar; sections and cards keep this much room above them when scrolled to. */
const SPY_OFFSET = 150;
const ALL_IDS = [...FEATURE_GROUPS.map((g) => g.id), ...FEATURE_GROUPS.flatMap((g) => g.features.map((f) => f.id))];

function PlatformLabel({ platform, className = '' }: { platform: BuiltPlatform; className?: string }) {
    const { t } = useLanguage();
    const Icon = PLATFORM_ICONS[platform];

    return (
        <span className={`inline-flex shrink-0 items-center gap-1.5 text-xs text-muted-foreground ${className}`}>
            <Icon className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            {t(`features.platform.${platform}`)}
        </span>
    );
}

function prefersReducedMotion(): boolean {
    return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function FeatureCard({ feature, platform }: { feature: BuiltFeature; platform: BuiltPlatform }) {
    const { language, t } = useLanguage();

    return (
        <article id={feature.id} className="flex h-full scroll-mt-36 flex-col gap-3 rounded-2xl bg-card p-5 shadow-card">
            <div className="flex items-start justify-between gap-2">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-soft text-primary-soft-foreground">
                    <feature.icon className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
                </span>
                {feature.isNew && (
                    <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-semibold text-accent-soft-foreground">{t('features.new-tag')}</span>
                )}
            </div>
            <h3 className="text-lg font-semibold leading-snug text-foreground">{localizeDeEn(feature.title, language)}</h3>
            <p className="flex-1 text-sm leading-6 text-muted-foreground">{localizeDeEn(feature.text, language)}</p>
            <details className="group">
                <summary className="flex min-h-11 cursor-pointer list-none items-center gap-1.5 rounded-lg text-sm font-medium text-primary-text [&::-webkit-details-marker]:hidden">
                    <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180 motion-reduce:transition-none" strokeWidth={1.5} aria-hidden="true" />
                    {t('features.details', { count: feature.capabilities.length })}
                </summary>
                <ul className="divide-y divide-hairline pb-1">
                    {feature.capabilities.map((capability, index) => (
                        <li key={index} className="flex items-start justify-between gap-3 py-2 text-sm text-foreground">
                            <span>{localizeDeEn(capability.label, language)}</span>
                            <PlatformLabel platform={capability.platform} className="pt-0.5" />
                        </li>
                    ))}
                </ul>
            </details>
            <div className="flex items-center justify-between gap-3 border-t border-hairline pt-3">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-success-soft px-2.5 py-1 text-xs font-semibold text-success">
                    <Check className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
                    {t('features.status-available')}
                </span>
                <PlatformLabel platform={platform} />
            </div>
        </article>
    );
}

export default function FeaturesPageContent() {
    const { language, t } = useLanguage();
    const [filter, setFilter] = useState<PlatformFilter>('all');
    const [activeId, setActiveId] = useState<string>(FEATURE_GROUPS[0]!.id);
    const [pendingScroll, setPendingScroll] = useState<string | null>(null);
    const stripRef = useRef<HTMLDivElement>(null);
    const lockUntil = useRef(0);

    const groups = useMemo(() => filterGroups(FEATURE_GROUPS, filter), [filter]);
    const total = countFeatures(groups);
    // The platform on a card comes from all its capabilities, not from the filtered subset.
    const platformById = useMemo(() => new Map(FEATURE_GROUPS.flatMap((g) => g.features.map((f) => [f.id, featurePlatform(f)] as const))), []);

    const scrollToId = useCallback((id: string) => {
        const el = document.getElementById(id);
        if (!el) return;
        el.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
        lockUntil.current = Date.now() + 900;
        const heading = el.matches('section') ? el.querySelector<HTMLElement>('h2') : el;
        heading?.focus({ preventScroll: true });
    }, []);

    // Anchor chips and "new" tiles: scroll to the target (showing everything first when the filter hides it), keep the hash in the URL.
    const goTo = (event: MouseEvent, id: string, groupId: string) => {
        event.preventDefault();
        history.replaceState(null, '', `#${id}`);
        setActiveId(groupId);
        if (filter !== 'all' && !groups.some((g) => g.id === id || g.features.some((f) => f.id === id))) setFilter('all');
        setPendingScroll(id);
    };

    useEffect(() => {
        if (!pendingScroll) return;
        // After the filter change rendered, so the target exists.
        const frame = requestAnimationFrame(() => {
            scrollToId(pendingScroll);
            setPendingScroll(null);
        });
        return () => cancelAnimationFrame(frame);
    }, [pendingScroll, filter, scrollToId]);

    // Initial hash and manual hash changes (browser back, pasted link).
    useEffect(() => {
        const onHash = () => {
            const id = idFromHash(window.location.hash, ALL_IDS);
            if (!id) return;
            const group = FEATURE_GROUPS.find((g) => g.id === id || g.features.some((f) => f.id === id));
            if (group) setActiveId(group.id);
            setFilter('all');
            setPendingScroll(id);
        };
        onHash();
        window.addEventListener('hashchange', onHash);
        return () => window.removeEventListener('hashchange', onHash);
    }, []);

    // Scroll spy.
    useEffect(() => {
        let frame = 0;
        const update = () => {
            frame = 0;
            if (Date.now() < lockUntil.current) return;
            const tops = groups.flatMap((g) => {
                const el = document.getElementById(g.id);
                return el ? [{ id: g.id, top: el.getBoundingClientRect().top }] : [];
            });
            const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
            const next = atBottom && tops.length > 0 ? tops[tops.length - 1]!.id : pickActiveGroup(tops, SPY_OFFSET);
            if (next) setActiveId(next);
        };
        const onScroll = () => {
            if (!frame) frame = requestAnimationFrame(update);
        };
        update();
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onScroll);
        return () => {
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('resize', onScroll);
            if (frame) cancelAnimationFrame(frame);
        };
    }, [groups]);

    // Keep the active chip visible inside the horizontally scrolling strip (without moving the page).
    useEffect(() => {
        const strip = stripRef.current;
        const chip = strip?.querySelector<HTMLElement>('[aria-current="true"][data-chip]');
        if (!strip || !chip) return;
        const left = chip.offsetLeft - strip.offsetLeft;
        if (left < strip.scrollLeft || left + chip.offsetWidth > strip.scrollLeft + strip.clientWidth) {
            strip.scrollTo({ left: left - 16, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
        }
    }, [activeId]);

    return (
        <div>
            <div className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 sm:pt-18 lg:px-8">
                <div className="grid items-end gap-8 lg:grid-cols-[1.3fr_1fr] lg:gap-12">
                    <header>
                        <h1 className="font-display text-4xl leading-[1.08] text-foreground sm:text-5xl lg:text-6xl">
                            {t('features.title-lead')} <Marker>{t('features.title-mark')}</Marker>
                        </h1>
                        <p className="mt-5 max-w-xl text-lg leading-8 text-muted-foreground">{t('features.intro')}</p>
                    </header>
                    <aside className="rounded-2xl bg-accent-soft p-5 text-sm leading-6 text-accent-soft-foreground">
                        <p className="font-semibold">{t('features.missing-title')}</p>
                        <p className="mt-1">{t('features.missing-text')}</p>
                    </aside>
                </div>

                <section className="mt-12" aria-labelledby="features-new">
                    <h2 id="features-new" className="text-xl font-semibold text-foreground">
                        {t('features.new-title')}
                    </h2>
                    <ul className="mt-5 grid gap-4 md:grid-cols-3">
                        {NEW_HIGHLIGHTS.map((item, i) => {
                            const groupId = FEATURE_GROUPS.find((g) => g.features.some((f) => f.id === item.featureId))!.id;
                            return (
                                <li key={item.featureId}>
                                    <Reveal delay={i * 60} className="h-full">
                                        <a
                                            href={`#${item.featureId}`}
                                            onClick={(e) => goTo(e, item.featureId, groupId)}
                                            className="flex h-full min-h-11 flex-col gap-3 rounded-2xl bg-primary p-5 text-primary-foreground shadow-hero transition-transform hover:-translate-y-0.5 active:scale-[0.99] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                                        >
                                            <span className="flex items-center justify-between gap-2">
                                                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-foreground/15">
                                                    <item.icon className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
                                                </span>
                                                <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-semibold text-accent-soft-foreground">
                                                    {t('features.new-tag-month')}
                                                </span>
                                            </span>
                                            <span className="text-lg font-semibold leading-snug">{localizeDeEn(item.title, language)}</span>
                                            <span className="text-sm leading-6">{localizeDeEn(item.text, language)}</span>
                                        </a>
                                    </Reveal>
                                </li>
                            );
                        })}
                    </ul>
                </section>
            </div>

            <nav aria-label={t('features.nav-label')} className="sticky top-16 z-30 mt-12 border-y border-hairline bg-background">
                <div ref={stripRef} className="mx-auto flex max-w-7xl items-center gap-2 overflow-x-auto px-4 py-2 [scrollbar-width:none] sm:px-6 lg:px-8 [&::-webkit-scrollbar]:hidden">
                    <div role="group" aria-label={t('features.filter-label')} className="inline-flex shrink-0 gap-1 rounded-xl bg-card p-1 shadow-card">
                        {PLATFORM_FILTERS.map((f) => (
                            <button
                                key={f}
                                type="button"
                                aria-pressed={filter === f}
                                onClick={() => setFilter(f)}
                                className={`min-h-11 min-w-11 rounded-lg px-4 text-sm font-medium transition-colors active:scale-[0.98] ${
                                    filter === f ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                                }`}
                            >
                                {f === 'all' ? t('features.filter-all') : t(`features.platform.${f}`)}
                            </button>
                        ))}
                    </div>
                    <span className="mx-1 h-6 w-px shrink-0 bg-hairline" aria-hidden="true" />
                    {groups.map((group) => (
                        <a
                            key={group.id}
                            href={`#${group.id}`}
                            data-chip=""
                            aria-current={activeId === group.id ? 'true' : undefined}
                            onClick={(e) => goTo(e, group.id, group.id)}
                            className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full px-4 text-sm font-medium transition-colors ${
                                activeId === group.id
                                    ? 'bg-primary-soft text-primary-soft-foreground'
                                    : 'bg-card text-foreground shadow-card hover:bg-muted'
                            }`}
                        >
                            <group.icon className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                            {localizeDeEn(group.nav, language)}
                        </a>
                    ))}
                </div>
            </nav>

            <p className="sr-only" role="status">
                {t('features.live-count', { count: total })}
            </p>

            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                {groups.map((group) => (
                    <section key={group.id} id={group.id} aria-labelledby={`h-${group.id}`} className="scroll-mt-36 pt-14">
                        <div className="mb-5 flex items-center gap-4">
                            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary-soft text-primary-soft-foreground">
                                <group.icon className="h-6 w-6" strokeWidth={1.5} aria-hidden="true" />
                            </span>
                            <div className="min-w-0 flex-1">
                                <h2 id={`h-${group.id}`} tabIndex={-1} className="text-2xl font-semibold text-foreground outline-none sm:text-3xl">
                                    {localizeDeEn(group.title, language)}
                                </h2>
                                <p className="mt-0.5 text-sm text-muted-foreground">{localizeDeEn(group.summary, language)}</p>
                            </div>
                            <span className="hidden shrink-0 text-sm text-muted-foreground sm:block">
                                {group.features.length === 1 ? t('features.count-one') : t('features.count', { count: group.features.length })}
                            </span>
                        </div>
                        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {group.features.map((feature, i) => (
                                <li key={feature.id}>
                                    <Reveal delay={(i % 3) * 60} className="h-full">
                                        <FeatureCard feature={feature} platform={platformById.get(feature.id) ?? 'both'} />
                                    </Reveal>
                                </li>
                            ))}
                        </ul>
                    </section>
                ))}

                <Reveal className="mt-16 pb-16 sm:pb-20">
                    <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-primary p-8 text-primary-foreground shadow-hero sm:flex-row sm:items-center sm:p-10">
                        <div className="max-w-xl">
                            <h2 className="text-2xl font-semibold sm:text-3xl">{t('features.roadmap-title')}</h2>
                            <p className="mt-2">{t('features.roadmap-text')}</p>
                        </div>
                        <div className="flex flex-wrap gap-3">
                            <Link
                                href="/roadmap"
                                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary-foreground px-5 text-sm font-semibold text-primary transition-colors hover:bg-primary-foreground/90"
                            >
                                {t('features.roadmap-teaser-link')}
                                <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                            </Link>
                            <Link
                                href="/contact#beta"
                                className="inline-flex min-h-11 items-center rounded-xl px-5 text-sm font-semibold text-primary-foreground ring-1 ring-inset ring-primary-foreground/70 transition-colors hover:bg-primary-foreground/10"
                            >
                                {t('mk.hero.cta')}
                            </Link>
                        </div>
                    </div>
                </Reveal>
            </div>
        </div>
    );
}
