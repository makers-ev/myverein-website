'use client';

import Link from 'next/link';
import { ArrowRight, Check, Minus, ShieldCheck, Users, Server, FileSignature, Scale } from 'lucide-react';

import DeviceShowcase from '@/components/marketing/DeviceShowcase';
import Finale from '@/components/marketing/Finale';
import { getItem } from '@/components/marketing/marketingData';
import { Band, CheckMark, MK_BTN_PRIMARY, MK_BTN_SECONDARY, MK_LINK, MK_WRAP, Marker, SectionHead } from '@/components/marketing/Sketch';
import { useLanguage } from '@/contexts/LanguageContext';

type Rating = 'yes' | 'partly' | 'rarely' | 'no' | 'notyet';

/** Category view, deliberately coarse and hedged on the page. MyVerein column only claims what is live. */
const COMPARE_ROWS: { id: string; classic: Rating; platform: Rating; chat: Rating; mv: Rating }[] = [
    { id: 'members', classic: 'rarely', platform: 'partly', chat: 'partly', mv: 'yes' },
    { id: 'multi', classic: 'rarely', platform: 'partly', chat: 'no', mv: 'yes' },
    { id: 'noaccount', classic: 'yes', platform: 'partly', chat: 'no', mv: 'yes' },
    { id: 'rights', classic: 'partly', platform: 'partly', chat: 'no', mv: 'yes' },
    { id: 'voting', classic: 'rarely', platform: 'partly', chat: 'no', mv: 'yes' },
    { id: 'material', classic: 'rarely', platform: 'partly', chat: 'no', mv: 'yes' },
    { id: 'hosting', classic: 'partly', platform: 'partly', chat: 'rarely', mv: 'yes' },
    { id: 'avv', classic: 'partly', platform: 'partly', chat: 'no', mv: 'yes' },
    { id: 'gdpr', classic: 'partly', platform: 'partly', chat: 'no', mv: 'yes' },
    { id: 'family', classic: 'rarely', platform: 'partly', chat: 'no', mv: 'yes' },
    { id: 'public', classic: 'rarely', platform: 'partly', chat: 'no', mv: 'yes' },
    { id: 'start', classic: 'yes', platform: 'yes', chat: 'partly', mv: 'yes' },
    { id: 'billing', classic: 'yes', platform: 'yes', chat: 'no', mv: 'notyet' },
];

const PRIVACY_POINTS = [
    { n: 1, Icon: Server },
    { n: 2, Icon: FileSignature },
    { n: 3, Icon: Scale },
] as const;

const SPECIAL_IDS = ['member-card', 'voting', 'material-lending', 'broadcast', 'shift-planning', 'rides', 'parent-access', 'consents', 'public-page', 'sponsor-profiles', 'lead-inbox', 'association-export'] as const;

function RatingCell({ rating, mv = false }: { rating: Rating; mv?: boolean }) {
    const { t } = useLanguage();
    const good = rating === 'yes';
    return (
        <span className={`inline-flex items-center gap-1.5 text-sm ${mv ? 'font-bold text-primary-text' : 'text-muted-foreground'}`}>
            {good ? <Check className="size-4" strokeWidth={2} aria-hidden="true" /> : <Minus className="size-4" strokeWidth={1.5} aria-hidden="true" />}
            {t(`why.compare.${rating}`)}
        </span>
    );
}

function BulletList({ prefix, count }: { prefix: string; count: number }) {
    const { t } = useLanguage();
    return (
        <ul className="mt-5 space-y-3">
            {Array.from({ length: count }, (_, i) => (
                <li key={i} className="flex items-start gap-3 text-[0.9375rem] leading-relaxed">
                    <span aria-hidden="true" className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary-soft-foreground">
                        <CheckMark className="size-3.5" />
                    </span>
                    {t(`${prefix}.${i + 1}`)}
                </li>
            ))}
        </ul>
    );
}

export default function WhyPageContent() {
    const { t } = useLanguage();
    const cols = ['classic', 'platform', 'chat'] as const;

    return (
        <main>
            <section aria-labelledby="why-hero-title" className={`${MK_WRAP} pb-8 pt-16 sm:pb-12 sm:pt-24`}>
                <h1 id="why-hero-title" className="max-w-3xl text-[2.5rem] font-extrabold leading-[1.05] tracking-[-0.03em] text-foreground sm:text-[3.75rem]">
                    <Marker>{t('why.hero.title')}</Marker>
                </h1>
                <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground sm:text-[1.1875rem]">{t('why.hero.body')}</p>
                <div className="mt-8 flex flex-wrap gap-3">
                    <Link href="/contact#beta" className={MK_BTN_PRIMARY}>
                        {t('why.hero.cta')}
                    </Link>
                    <Link href="/features" className={MK_BTN_SECONDARY}>
                        {t('why.hero.cta2')}
                    </Link>
                </div>
            </section>

            <DeviceShowcase all />

            <Band id="beide-seiten" labelledBy="why-both-title">
                <SectionHead id="why-both-title" title={t('why.both.title')} intro={t('why.both.intro')} />
                <div className="mt-10 grid gap-6 md:grid-cols-2">
                    <article className="rounded-2xl bg-card p-6 shadow-card sm:p-8">
                        <ShieldCheck className="size-8 text-primary-text" strokeWidth={1.5} aria-hidden="true" />
                        <h3 className="mt-3 text-2xl font-bold tracking-[-0.01em]">{t('why.both.admin.title')}</h3>
                        <BulletList prefix="why.both.admin" count={5} />
                    </article>
                    <article className="rounded-2xl bg-card p-6 shadow-card sm:p-8">
                        <Users className="size-8 text-primary-text" strokeWidth={1.5} aria-hidden="true" />
                        <h3 className="mt-3 text-2xl font-bold tracking-[-0.01em]">{t('why.both.members.title')}</h3>
                        <BulletList prefix="why.both.members" count={5} />
                    </article>
                </div>
                <p className="mt-8 max-w-2xl text-lg font-semibold text-foreground">{t('why.both.note')}</p>
            </Band>


            <Band tone="soft" id="mehrere-vereine" labelledBy="why-multi-title">
                <SectionHead id="why-multi-title" title={t('why.multi.title')} intro={t('why.multi.intro')} />
                <ol className="mt-10 grid gap-6 sm:grid-cols-3">
                    {[1, 2, 3].map((n) => (
                        <li key={n} className="rounded-2xl bg-card p-6 shadow-card">
                            <span aria-hidden="true" className="flex size-9 items-center justify-center rounded-full bg-primary text-base font-bold text-primary-foreground">
                                {n}
                            </span>
                            <h3 className="mt-4 text-xl font-bold">{t(`why.multi.${n}.title`)}</h3>
                            <p className="mt-1.5 text-[0.9375rem] text-muted-foreground">{t(`why.multi.${n}.body`)}</p>
                        </li>
                    ))}
                </ol>
                <p className="mt-8 font-semibold">{t('why.multi.cond')}</p>
                <p className="mt-2 max-w-2xl text-sm text-muted-foreground">{t('why.multi.web')}</p>
            </Band>


            <Band tone="soft" id="datenschutz" labelledBy="why-privacy-title">
                <SectionHead id="why-privacy-title" title={t('why.privacy.title')} intro={t('why.privacy.intro')} />
                <ul className="mt-10 grid gap-5 sm:grid-cols-3">
                    {PRIVACY_POINTS.map(({ n, Icon }) => (
                        <li key={n} className="flex items-start gap-4 rounded-2xl bg-card p-6 shadow-card">
                            <Icon className="size-7 shrink-0 text-primary-text" strokeWidth={1.5} aria-hidden="true" />
                            <div>
                                <h3 className="text-lg font-bold">{t(`why.privacy.${n}.title`)}</h3>
                                <p className="mt-1.5 text-[0.9375rem] leading-6 text-muted-foreground">{t(`why.privacy.${n}.body`)}</p>
                            </div>
                        </li>
                    ))}
                </ul>
                <div className="mt-8 max-w-3xl rounded-2xl border border-control bg-card p-6">
                    <h3 className="text-lg font-bold">{t('why.privacy.split.title')}</h3>
                    <p className="mt-2 text-[0.9375rem] leading-6">{t('why.privacy.split.club')}</p>
                    <p className="mt-2 text-[0.9375rem] leading-6 text-muted-foreground">{t('why.privacy.split.mv')}</p>
                </div>
            </Band>

            <Band id="vergleich" labelledBy="why-compare-title">
                <SectionHead id="why-compare-title" title={t('why.compare.title')} intro={t('why.compare.intro')} />
                <div className="relative mt-10 overflow-x-auto rounded-2xl bg-card shadow-card">
                    <table className="w-full min-w-[44rem] border-collapse text-left">
                        <caption className="sr-only">{t('why.compare.title')}</caption>
                        <thead>
                            <tr className="border-b border-control">
                                <th scope="col" className="p-4 text-sm font-semibold">
                                    {t('why.compare.col.criterion')}
                                </th>
                                {cols.map((c) => (
                                    <th key={c} scope="col" className="p-4 text-sm font-semibold text-muted-foreground">
                                        {t(`why.compare.col.${c}`)}
                                    </th>
                                ))}
                                <th scope="col" className="bg-primary-soft p-4 text-sm font-extrabold text-primary-soft-foreground">
                                    {t('why.compare.col.mv')}
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {COMPARE_ROWS.map((row) => (
                                <tr key={row.id} className="border-b border-control last:border-b-0">
                                    <th scope="row" className="p-4 text-[0.9375rem] font-medium">
                                        {t(`why.compare.row.${row.id}`)}
                                    </th>
                                    {cols.map((c) => (
                                        <td key={c} className="p-4">
                                            <RatingCell rating={row[c]} />
                                        </td>
                                    ))}
                                    <td className="bg-primary-soft p-4">
                                        <RatingCell rating={row.mv} mv />
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <p className="mt-4 max-w-3xl text-sm font-medium">{t('why.compare.billingnote')}</p>
                <p className="mt-2 max-w-3xl text-sm text-muted-foreground">{t('why.compare.disclaimer')}</p>
            </Band>

            <Band tone="card" id="besonderes" labelledBy="why-special-title">
                <SectionHead id="why-special-title" title={t('why.special.title')} intro={t('why.special.intro')} />
                <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    {SPECIAL_IDS.map((id) => {
                        const item = getItem(id);
                        return (
                            <li key={id} className="rounded-2xl bg-background p-5 shadow-card">
                                <h3 className="text-lg font-bold leading-snug">{t(`${item.i18nKey}.title`)}</h3>
                                <p className="mt-2 text-sm leading-6 text-muted-foreground">{t(`${item.i18nKey}.body`)}</p>
                            </li>
                        );
                    })}
                </ul>
                <Link href="/features" className={`${MK_LINK} mt-8`}>
                    {t('why.hero.cta2')}
                    <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
            </Band>

            <Band id="ehrlich" labelledBy="why-honest-title">
                <div className="max-w-3xl rounded-2xl border border-dashed border-control p-6 sm:p-8">
                    <h2 id="why-honest-title" className="text-2xl font-extrabold tracking-[-0.02em]">
                        {t('why.billing.title')}
                    </h2>
                    <p className="mt-3 text-[1.0625rem] leading-relaxed">{t('why.billing.body')}</p>
                    <h3 className="mt-6 text-lg font-bold">{t('why.honest.title')}</h3>
                    <p className="mt-3 text-[1.0625rem] leading-relaxed text-muted-foreground">{t('why.honest.body')}</p>
                    <h3 className="mt-6 text-lg font-bold">{t('why.contact.title')}</h3>
                    <p className="mt-2 text-[1.0625rem] leading-relaxed text-muted-foreground">{t('why.contact.body')}</p>
                    <Link href="/contact" className={`${MK_LINK} mt-2`}>
                        {t('why.contact.link')}
                        <ArrowRight className="size-4" aria-hidden="true" />
                    </Link>
                    <br />
                    <Link href="/roadmap" className={`${MK_LINK} mt-2`}>
                        {t('why.honest.link')}
                        <ArrowRight className="size-4" aria-hidden="true" />
                    </Link>
                </div>
            </Band>

            <Finale />
        </main>
    );
}
