import { getSeoContent } from '@/lib/seo-content';
import { parseBody, plainSummary, type Inline } from '@/lib/seo-types';

const INK = '#faf9f6';
const MUTED = '#57534e';
const SOFT = '#44403c';
const GOLD = '#bfa81f';
const GOLD_DEEP = '#8f7d12';
const HEAD = '#1c1917';

function renderInline(parts: Inline[]) {
    return parts.map((p, i) =>
        p.href ? (
            <a key={i} href={p.href} style={{ color: HEAD, textDecoration: 'underline', textUnderlineOffset: 3, textDecorationColor: 'rgba(191,168,31,.7)' }}>
                {p.text}
            </a>
        ) : (
            <span key={i}>{p.text}</span>
        )
    );
}

/**
 * Server-rendered, so the text is in the page HTML for search engines.
 * It sits at the very bottom of the site, collapsed, for people who scroll all the way down.
 */
export default async function SeoJournal() {
    const { heading, posts } = await getSeoContent();
    const live = posts.filter(p => p.published && p.title.trim() && p.body.trim());
    if (!live.length) return null;

    const jsonLd = {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: heading,
        itemListElement: live.map((p, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            item: {
                '@type': 'Article',
                headline: p.title,
                description: plainSummary(p.body),
                publisher: { '@type': 'Organization', name: 'New Eco Roses' },
            },
        })),
    };

    return (
        <section id="journal" aria-label={heading} style={{ backgroundColor: INK, color: SOFT, borderTop: '1px solid #e7e0d3' }}>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
            <div className="max-w-3xl mx-auto px-6 py-16 md:py-24">
                <div className="text-center mb-10 md:mb-14">
                    <span className="block text-[10px] uppercase font-medium mb-4" style={{ color: GOLD_DEEP, letterSpacing: '0.34em' }}>
                        Notes on flowers &amp; gifting
                    </span>
                    <h2
                        className="text-3xl md:text-4xl leading-tight"
                        style={{ fontFamily: 'var(--font-cormorant), Georgia, serif', fontWeight: 500, color: HEAD, letterSpacing: '0.01em' }}
                    >
                        {heading}
                    </h2>
                    <div className="mx-auto mt-6 h-px w-12" style={{ backgroundColor: GOLD, opacity: 0.7 }} />
                </div>

                <div style={{ borderTop: '1px solid #e7e0d3' }}>
                    {live.map(post => (
                        <details key={post.id} className="group" style={{ borderBottom: '1px solid #e7e0d3' }}>
                            <summary className="flex items-center justify-between gap-6 py-5 md:py-6 cursor-pointer list-none [&::-webkit-details-marker]:hidden">
                                <h3
                                    className="text-lg md:text-xl transition-colors"
                                    style={{ fontFamily: 'var(--font-cormorant), Georgia, serif', fontWeight: 500, color: HEAD }}
                                >
                                    {post.title}
                                </h3>
                                <span
                                    aria-hidden="true"
                                    className="shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-base leading-none transition-transform duration-300 group-open:rotate-45"
                                    style={{ border: '1px solid #d6cfc2', color: GOLD_DEEP }}
                                >
                                    +
                                </span>
                            </summary>
                            <div className="pb-8 pr-2 md:pr-10 space-y-4 text-[14px] md:text-[15px] leading-[1.85]" style={{ color: MUTED }}>
                                {parseBody(post.body).map((b, i) => {
                                    if (b.type === 'h') {
                                        return (
                                            <h4 key={i} className="pt-3 text-[11px] uppercase font-semibold" style={{ color: HEAD, letterSpacing: '0.2em' }}>
                                                {b.text}
                                            </h4>
                                        );
                                    }
                                    if (b.type === 'ul') {
                                        return (
                                            <ul key={i} className="space-y-1.5 pl-5 list-disc marker:text-[#bfa81f]">
                                                {b.items.map((it, j) => <li key={j}>{renderInline(it)}</li>)}
                                            </ul>
                                        );
                                    }
                                    return <p key={i}>{renderInline(b.parts)}</p>;
                                })}
                            </div>
                        </details>
                    ))}
                </div>
            </div>
        </section>
    );
}
