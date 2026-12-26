// Shared (client + server safe) types and a tiny, safe text formatter for the SEO journal.

export interface SeoPost {
    id: string;
    title: string;
    body: string;
    published: boolean;
}

export interface SeoContent {
    heading: string;
    posts: SeoPost[];
}

export const DEFAULT_SEO_HEADING = 'The New Eco Roses Journal';

export type Inline = { text: string; href?: string };
export type Block =
    | { type: 'h'; text: string }
    | { type: 'p'; parts: Inline[] }
    | { type: 'ul'; items: Inline[][] };

function safeHref(url: string): string | null {
    const u = url.trim();
    if (u.startsWith('/') && !u.startsWith('//')) return u;
    if (/^https?:\/\//i.test(u)) return u;
    return null;
}

/** [text](url) -> link. Anything else stays plain text (rendered by React, so it is always escaped). */
export function parseInline(line: string): Inline[] {
    const out: Inline[] = [];
    const re = /\[([^\]]+)\]\(([^)\s]+)\)/g;
    let last = 0;
    let m: RegExpExecArray | null;
    while ((m = re.exec(line))) {
        if (m.index > last) out.push({ text: line.slice(last, m.index) });
        const href = safeHref(m[2]);
        out.push(href ? { text: m[1], href } : { text: m[0] });
        last = m.index + m[0].length;
    }
    if (last < line.length) out.push({ text: line.slice(last) });
    return out.length ? out : [{ text: line }];
}

/**
 * Plain-text format used in the admin editor:
 *   ## Heading        -> sub heading
 *   - item            -> bullet list
 *   blank line        -> new paragraph
 *   [text](/shop)     -> link
 */
export function parseBody(body: string): Block[] {
    const blocks: Block[] = [];
    const lines = (body || '').replace(/\r\n/g, '\n').split('\n');
    let para: string[] = [];
    let list: string[] = [];
    const flushPara = () => {
        if (para.length) blocks.push({ type: 'p', parts: parseInline(para.join(' ')) });
        para = [];
    };
    const flushList = () => {
        if (list.length) blocks.push({ type: 'ul', items: list.map(parseInline) });
        list = [];
    };
    for (const raw of lines) {
        const line = raw.trim();
        if (!line) { flushPara(); flushList(); continue; }
        if (line.startsWith('## ')) { flushPara(); flushList(); blocks.push({ type: 'h', text: line.slice(3).trim() }); continue; }
        if (/^[-*•]\s+/.test(line)) { flushPara(); list.push(line.replace(/^[-*•]\s+/, '')); continue; }
        flushList();
        para.push(line);
    }
    flushPara();
    flushList();
    return blocks;
}

export function plainSummary(body: string, max = 160): string {
    const t = (body || '')
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
        .replace(/^##\s+/gm, '')
        .replace(/^[-*•]\s+/gm, '')
        .replace(/\s+/g, ' ')
        .trim();
    return t.length > max ? t.slice(0, max - 1).trimEnd() + '…' : t;
}

export function sanitizeSeoContent(input: any): SeoContent {
    const heading = String(input?.heading ?? '').trim().slice(0, 80) || DEFAULT_SEO_HEADING;
    const rawPosts: any[] = Array.isArray(input?.posts) ? input.posts.slice(0, 60) : [];
    const posts: SeoPost[] = rawPosts.map((p, i) => ({
        id: String(p?.id || `p${Date.now().toString(36)}${i}`).slice(0, 40),
        title: String(p?.title ?? '').trim().slice(0, 140),
        body: String(p?.body ?? '').slice(0, 20000),
        published: p?.published !== false,
    }));
    return { heading, posts };
}
