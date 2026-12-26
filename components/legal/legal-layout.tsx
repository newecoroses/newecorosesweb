import Link from 'next/link';

export type LegalBlock = string | { list: string[] };
export interface LegalSection { title: string; body: LegalBlock[] }

const PAGES = [
    { href: '/terms', label: 'Terms of Service' },
    { href: '/privacy', label: 'Privacy Policy' },
    { href: '/disclaimer', label: 'Disclaimer' },
    { href: '/shipping-refund', label: 'Shipping & Refunds' },
];

export const LEGAL_UPDATED = 'December 2026';

export default function LegalLayout({ title, intro, sections, current }: {
    eyebrow?: string; title: string; intro: string; sections: LegalSection[]; current: string;
}) {
    return (
        <main className="min-h-screen bg-white pt-28 md:pt-40 pb-28 px-5 md:px-10" style={{ color: '#111111' }}>
            <div className="max-w-[1040px] mx-auto">
                <header className="pb-10 md:pb-14 border-b" style={{ borderColor: '#111111' }}>
                    <h1 className="font-sans font-medium tracking-[-0.035em] leading-[1.02] text-[44px] md:text-[72px]" style={{ color: '#111111' }}>{title}</h1>
                    <p className="mt-6 text-[15px] md:text-[16px] leading-relaxed max-w-[520px]" style={{ color: '#555555' }}>{intro}</p>
                </header>

                <div className="grid md:grid-cols-[200px_1fr] gap-x-16 gap-y-10 pt-10 md:pt-14">
                    <aside className="md:sticky md:top-32 self-start">
                        <nav aria-label="Legal pages" className="flex md:flex-col flex-wrap gap-x-6 gap-y-2.5">
                            {PAGES.map(p => (
                                <Link
                                    key={p.href}
                                    href={p.href}
                                    className="text-[13px] transition-colors"
                                    style={{ color: p.href === current ? '#111111' : '#8a8a8a', fontWeight: p.href === current ? 600 : 400 }}
                                >
                                    {p.label}
                                </Link>
                            ))}
                        </nav>
                        <p className="hidden md:block mt-10 text-[12px]" style={{ color: '#8a8a8a' }}>Updated {LEGAL_UPDATED}</p>
                    </aside>

                    <div>
                        {sections.map((sec, i) => (
                            <section key={sec.title} className="py-9 first:pt-0 border-t first:border-t-0" style={{ borderColor: '#e5e5e5' }}>
                                <div className="grid md:grid-cols-[44px_1fr]">
                                    <span className="text-[13px] tabular-nums pt-[3px]" style={{ color: '#8a8a8a' }}>{i + 1}</span>
                                    <div>
                                        <h2 className="text-[19px] font-semibold tracking-[-0.01em]" style={{ color: '#111111' }}>{sec.title}</h2>
                                        <div className="mt-3 space-y-3.5 text-[14.5px] leading-[1.8]" style={{ color: '#404040' }}>
                                            {sec.body.map((b, j) =>
                                                typeof b === 'string' ? (
                                                    <p key={j}>{b}</p>
                                                ) : (
                                                    <ul key={j} className="space-y-2">
                                                        {b.list.map(item => (
                                                            <li key={item} className="flex gap-3">
                                                                <span className="mt-[12px] w-[5px] h-px flex-shrink-0" style={{ background: '#111111' }} />
                                                                <span>{item}</span>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                ),
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </section>
                        ))}

                        <section className="pt-9 border-t" style={{ borderColor: '#111111' }}>
                            <p className="text-[13px]" style={{ color: '#8a8a8a' }}>Contact</p>
                            <p className="mt-2 text-[15px] leading-relaxed" style={{ color: '#111111' }}>
                                New Eco Roses, Regent Park &amp; New Alipore, Kolkata<br />
                                <a href="mailto:support@newecoroses.com" className="underline underline-offset-4">support@newecoroses.com</a>
                                {'  ·  '}
                                <a href="tel:+919936911611" className="underline underline-offset-4">+91 99369 11611</a>
                            </p>
                        </section>
                    </div>
                </div>
            </div>
        </main>
    );
}
