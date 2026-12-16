import { businessSchema, type Business } from './business-schema';
const files = import.meta.glob('../data/businesses/*.json', { eager: true, import: 'default' });
export const businesses: Business[] = Object.entries(files).map(([file, data]) => {
  const result = businessSchema.safeParse(data);
  if (!result.success) throw new Error(`Invalid business configuration: ${file}: ${result.error.message}`);
  return result.data;
});
const slugs = new Set<string>();
for (const b of businesses) { if (slugs.has(b.slug)) throw new Error(`Duplicate business slug: ${b.slug}`); slugs.add(b.slug); }
export const defaultBusiness = businesses.find(b => b.slug === 'evergreen-cleaning-austin') ?? businesses[0];
export function getBusiness(slug: string) { return businesses.find(b => b.slug === slug); }
export function businessHead(b?: Business) {
  if (!b) return { meta: [{ title: 'Website not found' }, { name: 'robots', content: 'noindex, nofollow' }] };
  return { meta: [{ title: b.seo.title }, { name: 'description', content: b.seo.description }, { property: 'og:title', content: b.seo.title }, { property: 'og:description', content: b.seo.description }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' }, { name: 'robots', content: b.mode === 'demo' ? 'noindex, nofollow' : 'index, follow' }], links: b.seo.canonicalUrl && b.mode === 'production' ? [{ rel: 'canonical', href: b.seo.canonicalUrl }] : [] };
}
