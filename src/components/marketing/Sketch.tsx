'use client';

import Image from 'next/image';
import type { ElementType, ReactNode } from 'react';

import { useLanguage } from '@/contexts/LanguageContext';

import type { Status } from './marketingData';
import { useInView } from './useInView';

/** Content column of every marketing chapter (1120px, same gutters as the navbar). */
export const MK_WRAP = 'mx-auto w-full max-w-[70rem] px-4 sm:px-6 lg:px-8';
/** Shared page rhythm of every chapter: 64px on phones, 96px from sm. */
export const MK_PAD = 'py-16 sm:py-24';
export const MK_SECTION = `${MK_WRAP} ${MK_PAD}`;

const FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-text';
const FOCUS_ON_PRIMARY = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-foreground';
const BTN = 'inline-flex min-h-13 items-center justify-center gap-2 rounded-lg px-6 text-base font-semibold transition-[filter,background-color,transform] active:scale-[0.98]';
/** Big call-to-action buttons (52px, 16px radius), one set for light surfaces and one for the dark blue band. */
export const MK_BTN_PRIMARY = `${BTN} bg-primary text-primary-foreground shadow-hero hover:brightness-110 ${FOCUS}`;
export const MK_BTN_SECONDARY = `${BTN} border border-control bg-card text-foreground hover:bg-muted ${FOCUS}`;
export const MK_BTN_ON_PRIMARY = `${BTN} bg-primary-foreground text-primary hover:brightness-95 ${FOCUS_ON_PRIMARY}`;
export const MK_BTN_OUTLINE_ON_PRIMARY = `${BTN} border border-primary-foreground/70 text-primary-foreground hover:bg-primary-foreground/10 ${FOCUS_ON_PRIMARY}`;
/** Link that reads as a text action with an arrow. */
export const MK_LINK = `inline-flex min-h-11 items-center gap-1.5 font-semibold text-primary-text underline-offset-4 hover:underline ${FOCUS}`;

const BAND_TONES = {
    plain: '',
    card: 'bg-card',
    soft: 'bg-primary-soft text-foreground',
    primary: 'bg-primary text-primary-foreground',
} as const;

/** One full-width chapter. `tone` picks the band colour; `className` lays out the inner column (grid, gaps). */
export function Band({
    tone = 'plain',
    id,
    labelledBy,
    className = '',
    children,
}: {
    tone?: keyof typeof BAND_TONES;
    id?: string;
    labelledBy?: string;
    className?: string;
    children: ReactNode;
}) {
    return (
        <section id={id} aria-labelledby={labelledBy} className={`scroll-mt-20 ${BAND_TONES[tone]}`}>
            <div className={`${MK_SECTION} ${className}`}>{children}</div>
        </section>
    );
}

/** Chapter heading: extra-bold system-font title, optional lead paragraph, calm left-aligned column. */
export function SectionHead({
    id,
    title,
    intro,
    tone = 'default',
    className = '',
}: {
    id: string;
    title: ReactNode;
    intro?: ReactNode;
    tone?: 'default' | 'onPrimary';
    className?: string;
}) {
    const onPrimary = tone === 'onPrimary';
    return (
        <div className={`max-w-2xl ${className}`}>
            <h2 id={id} className={`text-[2rem] font-extrabold leading-[1.08] tracking-[-0.03em] sm:text-[2.75rem] ${onPrimary ? 'text-primary-foreground' : 'text-foreground'}`}>
                {title}
            </h2>
            {intro && <p className={`mt-4 max-w-[34rem] text-lg leading-relaxed sm:text-[1.1875rem] ${onPrimary ? 'text-primary-foreground' : 'text-muted-foreground'}`}>{intro}</p>}
        </div>
    );
}

/** Raised sheet of paper: soft neutral shadow. */
export function PaperCard({
    children,
    as: Tag = 'div',
    className = '',
}: {
    children: ReactNode;
    as?: ElementType;
    className?: string;
}) {
    return <Tag className={`relative rounded-3xl bg-card p-6 text-card-foreground shadow-card ${className}`}>{children}</Tag>;
}

/** Files under `public/marketing/photos/` (all CC0 or public domain, credits in CREDITS.md there), resized to 1100x700 at build time. */
export type PhotoName = 'sporthalle' | 'sporthalle-aussen' | 'chor' | 'feuerwehr' | 'schach' | 'kleingarten' | 'orchester' | 'schiessanlage' | 'vereinsheim';

/**
 * Real photo served from our own origin (no third-party request). `unoptimized`: the files are already resized WebP, and the image
 * optimizer's internal fetch would be rejected by the host check in `proxy.ts`.
 * The frame crops it with `object-cover` to whatever height the layout gives.
 */
export function MarketingPhoto({ name, alt, className = '', priority = false }: { name: PhotoName; alt: string; className?: string; priority?: boolean }) {
    return (
        <div className={`relative overflow-hidden rounded-[1.25rem] bg-muted ${className}`}>
            <Image src={`/marketing/photos/${name}.webp`} alt={alt} width={1100} height={700} unoptimized priority={priority} className="size-full object-cover" />
        </div>
    );
}

/** Check mark in the chapter lists; decorative (the text carries the meaning). */
export function CheckMark({ className = '' }: { className?: string }) {
    return (
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className={`size-5 shrink-0 stroke-current ${className}`}>
            <path d="M5 12.5l4.5 4.5L19 7.5" />
        </svg>
    );
}

/** Highlighter stroke behind the hero's key phrase. The text stays readable without the stroke. */
export function Marker({ children, className = '' }: { children: ReactNode; className?: string }) {
    return <span className={`mk-marker ${className}`}>{children}</span>;
}

/**
 * Quiet status line that always states the status in words and shape (solid dot = built, dashed ring = planned),
 * so it never relies on colour alone.
 */
export function StatusBadge({ status, className = '' }: { status: Status; className?: string }) {
    const { t } = useLanguage();
    const live = status === 'live';
    return (
        <span className={`inline-flex items-center gap-2 whitespace-nowrap text-xs font-medium text-muted-foreground ${className}`}>
            <span aria-hidden="true" className={`size-2 rounded-full ${live ? 'bg-success' : 'border border-dashed border-muted-foreground'}`} />
            {live ? t('mk.status.live') : t('mk.status.soon')}
        </span>
    );
}

/**
 * Wrapper that renders a feature as solid ink (built) or as a dashed sketch (planned). A planned sketch "inks in" on
 * hover, keyboard focus inside it, and when scrolled into view, but it stays dashed and keeps its "planned" status.
 * `bodyClassName` lays out the content below the status line, so a row layout never squeezes the badge.
 */
export function StatusSketch({
    status,
    children,
    badge = true,
    as: Tag = 'div',
    className = '',
    bodyClassName = '',
}: {
    status: Status;
    children: ReactNode;
    badge?: boolean;
    as?: ElementType;
    className?: string;
    bodyClassName?: string;
}) {
    const { ref, stateClass } = useInView<HTMLElement>();
    const live = status === 'live';
    return (
        <Tag
            ref={ref}
            className={`relative rounded-2xl border p-5 sm:p-6 ${
                live ? 'border-solid border-border bg-card text-card-foreground shadow-xs' : `mk-sketch border-dashed ${stateClass}`
            } ${className}`}
        >
            {badge && <StatusBadge status={status} className="mb-3" />}
            <div className={bodyClassName}>{children}</div>
        </Tag>
    );
}

/**
 * Hand-drawn stroke(s) that draw themselves once scrolled into view. Paths use `pathLength=1`, so the CSS needs no
 * per-path lengths. `delay` picks one of the predefined mk-d1..mk-d12 steps.
 */
export function Draw({
    paths,
    viewBox,
    className = '',
    pathClassName = 'stroke-accent',
    delay,
    label,
}: {
    paths: string | string[];
    viewBox: string;
    className?: string;
    /** Stroke colour/width classes for the paths, e.g. `stroke-primary stroke-[3]`. */
    pathClassName?: string;
    delay?: number;
    /** Gives the drawing an accessible name; omit for decorative strokes. */
    label?: string;
}) {
    const { ref, stateClass } = useInView<SVGSVGElement>();
    const list = Array.isArray(paths) ? paths : [paths];
    const delayClass = delay ? `mk-d${Math.min(Math.max(Math.round(delay), 1), 12)}` : '';
    return (
        <svg
            ref={ref}
            viewBox={viewBox}
            fill="none"
            className={`${stateClass} ${className}`}
            {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true, focusable: false })}
        >
            {list.map((d) => (
                <path key={d} d={d} pathLength={1} strokeLinecap="round" strokeLinejoin="round" className={`mk-draw ${delayClass} ${pathClassName}`} />
            ))}
        </svg>
    );
}
