'use client';

import { useLanguage } from '@/contexts/LanguageContext';

import { getItem, trustPointIds } from './marketingData';
import { Band, CheckMark, SectionHead } from './Sketch';

/** Chapter "Vertrauen statt Kleingedrucktes": four protections the club can check for itself. */
export default function TrustSection() {
    const { t } = useLanguage();
    const consents = getItem('consents');

    return (
        <Band tone="primary" id="vertrauen" labelledBy="mk-trust-title">
            <SectionHead id="mk-trust-title" tone="onPrimary" className="max-w-[40rem]" title={`${t('mk.trust.title.pre')} ${t('mk.trust.title.mark')}`} intro={t('mk.trust.intro')} />

            <ul className="mt-10 grid gap-x-14 gap-y-9 sm:grid-cols-2">
                {trustPointIds.map((id) => {
                    const item = getItem(id);
                    return (
                        <li key={id} className="flex items-start gap-4">
                            <span aria-hidden="true" className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary-foreground/15">
                                <CheckMark className="size-[1.125rem]" />
                            </span>
                            <div>
                                <h3 className="text-xl font-bold tracking-[-0.01em]">{t(`${item.i18nKey}.title`)}</h3>
                                <p className="mt-1.5 max-w-[25rem] text-[0.9375rem]">{t(`mk.trust.check.${id}`)}</p>
                            </div>
                        </li>
                    );
                })}
            </ul>

            <p className="mt-10 max-w-[45rem] text-sm">{t('mk.trust.honest')}</p>

            {consents.status === 'soon' && (
                <p className="mt-4 max-w-[45rem] rounded-2xl border border-dashed border-primary-foreground/60 px-5 py-4 text-sm">
                    <b>{t('mk.trust.soon.title')}.</b> {t('mk.trust.soon.body')}
                </p>
            )}
        </Band>
    );
}
