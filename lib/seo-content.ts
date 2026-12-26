import { unstable_cache } from 'next/cache';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { sanitizeSeoContent, type SeoContent, DEFAULT_SEO_HEADING } from '@/lib/seo-types';

export const SEO_SETTINGS_KEY = 'seo_journal';

/** Strict read (used by the admin editor). */
export async function readSeoContent(): Promise<SeoContent> {
    const { data, error }: any = await (supabaseAdmin as any)
        .from('site_settings')
        .select('value')
        .eq('key', SEO_SETTINGS_KEY)
        .maybeSingle();
    if (error) throw new Error(error.message);
    if (!data?.value) return { heading: DEFAULT_SEO_HEADING, posts: [] };
    try {
        return sanitizeSeoContent(typeof data.value === 'string' ? JSON.parse(data.value) : data.value);
    } catch {
        return { heading: DEFAULT_SEO_HEADING, posts: [] };
    }
}

/** Public read: cached for 5 minutes and never throws (a failure just hides the section). */
export const getSeoContent = unstable_cache(
    async (): Promise<SeoContent> => {
        try {
            return await readSeoContent();
        } catch {
            return { heading: DEFAULT_SEO_HEADING, posts: [] };
        }
    },
    ['seo-journal-v1'],
    { revalidate: 300 }
);
