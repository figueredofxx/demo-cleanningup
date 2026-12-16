import { z } from 'zod';
const text = z.string().min(1);
const image = z.object({ src: text, alt: text, illustrative: z.boolean().default(false) });
export const sectionNames = ['services', 'about', 'benefits', 'process', 'reviews', 'serviceAreas', 'faq', 'finalCTA'] as const;
export const businessSchema = z.object({
  schemaVersion: z.literal('1.0'), id: text, slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  mode: z.enum(['demo', 'production']).default('demo'), industry: text, locale: text.default('en-US'),
  business: z.object({ name: text, shortName: text, tagline: text, description: text }),
  branding: z.object({ theme: z.enum(['fresh-clean', 'outdoor-natural', 'bold-industrial', 'premium-refined']).default('fresh-clean'), fontPreset: z.enum(['editorial', 'modern']).default('editorial'), primaryColor: z.string().regex(/^oklch\([^;{}]+\)$/).optional() }),
  contact: z.object({ phone: z.string().nullable().default(null), email: z.string().email().nullable().default(null), quoteUrl: z.string().url().startsWith('https://').nullable().default(null) }).default({ phone: null, email: null, quoteUrl: null }),
  location: z.object({ city: text, state: text, serviceAreas: z.array(text).default([]) }),
  content: z.object({
    hero: z.object({ eyebrow: text, headline: text, emphasis: text, description: text, primaryCTA: text, secondaryCTA: text, image }),
    services: z.array(z.object({ name: text, description: text, icon: z.enum(['home', 'sparkles', 'key', 'building']).default('home'), image: image.optional() })).default([]),
    about: z.object({ eyebrow: text, headline: text, description: text, image }).nullable().default(null),
    benefits: z.array(z.object({ title: text, description: text })).default([]),
    process: z.array(z.object({ title: text, description: text })).default([]),
    reviews: z.array(z.object({ name: text, text: text, rating: z.number().min(1).max(5), sourceUrl: z.string().url() })).default([]),
    faq: z.array(z.object({ question: text, answer: text })).default([]),
    finalCTA: z.object({ headline: text, description: text }),
  }),
  sections: z.object({ order: z.array(z.enum(sectionNames)).refine(a => new Set(a).size === a.length, 'Duplicate sections'), hidden: z.array(z.enum(sectionNames)).default([]) }),
  seo: z.object({ title: text, description: text, canonicalUrl: z.string().url().nullable().default(null) }),
  demo: z.object({ showPreviewNotice: z.boolean().default(true), expiresAt: z.string().datetime().nullable().default(null) }),
}).superRefine((b, ctx) => {
  if (b.mode === 'production' && !b.contact.quoteUrl && !b.contact.phone && !b.contact.email) ctx.addIssue({ code: 'custom', path: ['contact'], message: 'Production requires a real contact or quote URL.' });
});
export type Business = z.infer<typeof businessSchema>;
export function isExpired(b: Business, now: number) { return b.mode === 'demo' && b.demo.expiresAt !== null && Date.parse(b.demo.expiresAt) <= now; }
export function visibleSections(b: Business) {
  return b.sections.order.filter(s => !b.sections.hidden.includes(s) && (s !== 'reviews' || b.content.reviews.length > 0) && (s !== 'services' || b.content.services.length > 0) && (s !== 'about' || b.content.about !== null) && (s !== 'benefits' || b.content.benefits.length > 0) && (s !== 'process' || b.content.process.length > 0) && (s !== 'faq' || b.content.faq.length > 0) && (s !== 'serviceAreas' || b.location.serviceAreas.length > 0));
}
