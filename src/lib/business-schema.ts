import { z } from 'zod';
const text = z.string().min(1);
const image = z.object({ src: text, alt: text, illustrative: z.boolean().default(false) });
export const sectionNames = ['trustBar', 'services', 'about', 'benefits', 'process', 'beforeAfter', 'ourWork', 'reviews', 'team', 'serviceAreas', 'pricing', 'offers', 'faq', 'quoteForm', 'finalCTA'] as const;
export const moduleNames = ['topBar', 'header', 'hero', ...sectionNames, 'footer', 'mobileCTA'] as const;
const httpsUrl = z.string().url().startsWith('https://');
export const businessSchema = z.object({
  schemaVersion: z.literal('1.0'), id: text, slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  mode: z.enum(['demo', 'production']).default('demo'), industry: text, locale: text.refine(v => { try { new Intl.NumberFormat(v); return true; } catch { return false; } }, 'Invalid locale').default('en-US'),
  business: z.object({ name: text, shortName: text, tagline: text, description: text }),
  branding: z.object({ theme: z.enum(['fresh-clean', 'outdoor-natural', 'bold-industrial', 'premium-refined']).default('fresh-clean'), fontPreset: z.enum(['editorial', 'modern']).default('editorial'), primaryColor: z.string().regex(/^oklch\([^;{}]+\)$/).optional() }),
  contact: z.object({ phone: z.string().nullable().default(null), email: z.string().email().nullable().default(null), quoteUrl: z.string().url().startsWith('https://').nullable().default(null) }).default({ phone: null, email: null, quoteUrl: null }),
  location: z.object({ city: text, state: text, serviceAreas: z.array(text).default([]), businessHours: z.array(text).default([]) }),
  footer: z.object({ legalLinks: z.array(z.object({ label: text, url: httpsUrl })).default([]) }).default({ legalLinks: [] }),
  content: z.object({
    hero: z.object({ eyebrow: text, headline: text, emphasis: text, description: text, primaryCTA: text, secondaryCTA: text, image }),
    services: z.array(z.object({ name: text, description: text, icon: z.enum(['home', 'sparkles', 'key', 'building']).default('home'), image: image.optional() })).default([]),
    about: z.object({ eyebrow: text, headline: text, description: text, image }).nullable().default(null),
    benefits: z.array(z.object({ title: text, description: text })).default([]),
    process: z.array(z.object({ title: text, description: text })).default([]),
    reviews: z.array(z.object({ name: text, text: text, rating: z.number().min(1).max(5), sourceUrl: z.string().url() })).default([]),
    faq: z.array(z.object({ question: text, answer: text })).default([]),
    trustBar: z.array(z.object({ label: text, value: text, sourceUrl: httpsUrl })).default([]),
    beforeAfter: z.array(z.object({ title: text, description: text, before: image, after: image })).default([]),
    ourWork: z.array(z.object({ title: text, description: text, image })).default([]),
    team: z.array(z.object({ name: text, role: text, bio: text, image })).default([]),
    pricing: z.array(z.object({ name: text, description: text, amount: z.number().nonnegative(), currency: z.string().regex(/^[A-Z]{3}$/).default('USD'), qualifier: text, features: z.array(text).default([]) })).default([]),
    offers: z.array(z.object({ title: text, description: text, terms: text, expiresAt: z.string().datetime(), startsAt: z.string().datetime().nullable().default(null) })).default([]),
    quoteForm: z.object({ headline: text, description: text }).default({ headline: 'Let’s talk about your home.', description: 'Tell us what you have in mind for your next clean.' }),
    finalCTA: z.object({ headline: text, description: text }),
  }),
  sections: z.object({ order: z.array(z.enum(sectionNames)).refine(a => new Set(a).size === a.length, 'Duplicate sections').default([...sectionNames]), hidden: z.array(z.enum(moduleNames)).default([]), enabled: z.partialRecord(z.enum(moduleNames), z.boolean()).default({}) }),
  seo: z.object({ title: text, description: text, canonicalUrl: z.string().url().nullable().default(null) }),
  demo: z.object({ showPreviewNotice: z.boolean().default(true), expiresAt: z.string().datetime().nullable().default(null) }),
}).superRefine((b, ctx) => {
  if (b.mode === 'production' && !b.contact.quoteUrl && !b.contact.phone && !b.contact.email) ctx.addIssue({ code: 'custom', path: ['contact'], message: 'Production requires a real contact or quote URL.' });
});
export type Business = z.infer<typeof businessSchema>;
export function isExpired(b: Business, now: number) { return b.mode === 'demo' && b.demo.expiresAt !== null && Date.parse(b.demo.expiresAt) <= now; }
export type ModuleName = typeof moduleNames[number];
export function activeOffers(b: Business, now: number) {
  return b.content.offers.filter(o => Date.parse(o.expiresAt) > now && (o.startsAt === null || Date.parse(o.startsAt) <= now));
}
export function moduleVisible(b: Business, name: ModuleName, now: number = Date.now()) {
  if (b.sections.hidden.includes(name) || b.sections.enabled[name] === false) return false;
  switch (name) {
    case 'trustBar': return b.content.trustBar.length > 0;
    case 'beforeAfter': return b.content.beforeAfter.some(p => !p.before.illustrative && !p.after.illustrative);
    case 'ourWork': return b.content.ourWork.some(p => !p.image.illustrative);
    case 'team': return b.content.team.some(p => !p.image.illustrative);
    case 'pricing': return b.content.pricing.length > 0;
    case 'offers': return activeOffers(b, now).length > 0;
    case 'reviews': return b.content.reviews.length > 0;
    case 'services': return b.content.services.length > 0;
    case 'about': return b.content.about !== null;
    case 'benefits': return b.content.benefits.length > 0;
    case 'process': return b.content.process.length > 0;
    case 'faq': return b.content.faq.length > 0;
    case 'serviceAreas': return b.location.serviceAreas.length > 0;
    default: return true;
  }
}
export function visibleSections(b: Business, now: number = Date.now()) {
  return b.sections.order.filter(s => moduleVisible(b, s, now));
}
