'use client';

import { useState } from 'react';

import { useLanguage } from '@/contexts/LanguageContext';

import { getItem, quizToolIds } from './marketingData';
import { Band, CheckMark, Marker, SectionHead } from './Sketch';

/** Each tool lists the items that replace (parts of) it. Status always comes from marketingData, never from here. */
const TOOLS: { id: (typeof quizToolIds)[number]; items: string[] }[] = [
    { id: 'excel', items: ['csv-import-export', 'members-no-account'] },
    { id: 'whatsapp', items: ['calendar', 'broadcast'] },
    { id: 'doodle', items: ['scheduling-poll'] },
    { id: 'attendance', items: ['meetings', 'training-attendance'] },
    { id: 'notes', items: ['bulletin-board', 'places'] },
];

/** Chapter "Wie viele Werkzeuge ersetzt MyVerein bei euch?": tick what you use today; nothing is stored or sent. */
export default function ToolQuiz() {
    const { t } = useLanguage();
    const [checked, setChecked] = useState<string[]>([]);

    const toggle = (id: string) => setChecked((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

    const picked = TOOLS.filter((tool) => checked.includes(tool.id));
    // A tool counts as fully replaced today only when none of its items is still planned.
    const nowCount = picked.filter((tool) => tool.items.every((id) => getItem(id).status === 'live')).length;
    const soonCount = picked.length - nowCount;

    return (
        <Band id="werkzeuge" labelledBy="mk-quiz-title" className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
            <div>
                <SectionHead
                    id="mk-quiz-title"
                    title={
                        <>
                            {t('mk.quiz.title.pre')} <Marker>{t('mk.quiz.title.mark')}</Marker>
                        </>
                    }
                    intro={t('mk.quiz.intro')}
                />
                <p className="mt-3.5 text-sm text-muted-foreground">{t('mk.quiz.privacy')}</p>
            </div>

            <div>
                <fieldset className="space-y-2.5">
                    <legend className="mb-2.5 text-sm font-semibold text-muted-foreground">{t('mk.quiz.legend')}</legend>
                    {TOOLS.map((tool) => (
                        <label
                            key={tool.id}
                            className="flex min-h-14 cursor-pointer items-center gap-3.5 rounded-2xl bg-card px-[1.125rem] py-2 text-base text-card-foreground shadow-card transition-colors hover:bg-muted has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-primary-text"
                        >
                            <input type="checkbox" checked={checked.includes(tool.id)} onChange={() => toggle(tool.id)} className="peer sr-only" />
                            <span
                                aria-hidden="true"
                                className="flex size-6 shrink-0 items-center justify-center rounded-[0.4375rem] border-2 border-control text-primary-foreground peer-checked:border-primary peer-checked:bg-primary peer-checked:[&>svg]:opacity-100"
                            >
                                <CheckMark className="size-4 opacity-0" />
                            </span>
                            {t(`mk.quiz.tool.${tool.id}`)}
                        </label>
                    ))}
                </fieldset>

                <div aria-live="polite" className="mt-4">
                    {picked.length === 0 ? (
                        <p className="text-sm text-muted-foreground">{t('mk.quiz.empty')}</p>
                    ) : (
                        <>
                            <p className="rounded-2xl bg-primary px-5 py-4 text-[1.0625rem] font-bold text-primary-foreground">
                                {nowCount > 0 ? t('mk.quiz.result', { n: nowCount, total: picked.length }) : t('mk.quiz.none')}
                            </p>
                            {soonCount > 0 && <p className="mt-2 text-sm text-muted-foreground">{t('mk.quiz.soon', { n: soonCount })}</p>}
                            <ul className="mt-3 space-y-1.5 text-sm text-muted-foreground">
                                {picked.map((tool) => (
                                    <li key={tool.id}>
                                        <span className="font-medium text-foreground">{t(`mk.quiz.tool.${tool.id}`)}</span>
                                        {': '}
                                        {tool.items
                                            .map((id) => {
                                                const item = getItem(id);
                                                return item.status === 'live' ? t(`${item.i18nKey}.title`) : `${t(`${item.i18nKey}.title`)} (${t('mk.status.soon')})`;
                                            })
                                            .join(' · ')}
                                    </li>
                                ))}
                            </ul>
                        </>
                    )}
                </div>
            </div>
        </Band>
    );
}
