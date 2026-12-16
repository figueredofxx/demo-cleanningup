import { describe, expect, it } from 'vitest';
import raw from '@/data/businesses/evergreen-cleaning-austin.json';
import { businessSchema, isExpired, visibleSections } from '@/lib/business-schema';
const b = businessSchema.parse(raw);
describe('Business configuration rules', () => {
  it('hides reviews when no real reviews exist', () => { expect(visibleSections({...b, sections:{order:['reviews','services'],hidden:[]}})).toEqual(['services']); });
  it('hides missing sections instead of showing empty containers', () => { expect(visibleSections({...b,content:{...b.content, services:[],about:null,faq:[],benefits:[],process:[]},location:{...b.location,serviceAreas:[]}})).toEqual(['finalCTA']); });
  it('honors section order and visibility', () => { expect(visibleSections({...b,sections:{order:['faq','services','finalCTA'],hidden:['services']}})).toEqual(['faq','finalCTA']); });
  it('expires demos on the configured date', () => { expect(isExpired({...b,demo:{...b.demo,expiresAt:'2026-12-23T00:00:00Z'}},Date.parse('2026-12-23T00:00:00Z'))).toBe(true); });
  it('never expires production pages', () => { expect(isExpired({...b,mode:'production',demo:{...b.demo,expiresAt:'2020-01-01T00:00:00Z'}},Date.now())).toBe(false); });
  it('requires a real contact in production', () => { expect(businessSchema.safeParse({...raw,mode:'production'}).success).toBe(false); });
  it('accepts a configured production quote destination', () => { expect(businessSchema.safeParse({...raw,mode:'production',contact:{...raw.contact,quoteUrl:'https://example.com/request-quote'}}).success).toBe(true); });
  it('rejects invalid slugs and duplicate section names', () => { expect(businessSchema.safeParse({...raw,slug:'../../evil'}).success).toBe(false); expect(businessSchema.safeParse({...raw,sections:{order:['faq','faq']}}).success).toBe(false); });
});
