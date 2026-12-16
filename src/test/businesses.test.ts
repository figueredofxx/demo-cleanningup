import { describe, expect, it } from 'vitest';
import raw from '@/data/businesses/evergreen-cleaning-austin.json';
import { businessSchema, isExpired, visibleSections, moduleNames, moduleVisible, activeOffers } from '@/lib/business-schema';
const b = businessSchema.parse(raw);
describe('Business configuration rules', () => {
  it('hides reviews when no real reviews exist', () => { expect(visibleSections({...b, sections:{...b.sections,order:['reviews','services'],hidden:[]}})).toEqual(['services']); });
  it('hides missing sections instead of showing empty containers', () => { expect(visibleSections({...b,content:{...b.content, services:[],about:null,faq:[],benefits:[],process:[]},location:{...b.location,serviceAreas:[]}})).toEqual(['quoteForm','finalCTA']); });
  it('honors section order and visibility', () => { expect(visibleSections({...b,sections:{...b.sections,order:['faq','services','finalCTA'],hidden:['services']}})).toEqual(['faq','finalCTA']); });
  it('expires demos on the configured date', () => { expect(isExpired({...b,demo:{...b.demo,expiresAt:'2026-12-23T00:00:00Z'}},Date.parse('2026-12-23T00:00:00Z'))).toBe(true); });
  it('never expires production pages', () => { expect(isExpired({...b,mode:'production',demo:{...b.demo,expiresAt:'2020-01-01T00:00:00Z'}},Date.now())).toBe(false); });
  it('requires a real contact in production', () => { expect(businessSchema.safeParse({...raw,mode:'production'}).success).toBe(false); });
  it('accepts a configured production quote destination', () => { expect(businessSchema.safeParse({...raw,mode:'production',contact:{...raw.contact,quoteUrl:'https://example.com/request-quote'}}).success).toBe(true); });
  it('rejects invalid slugs and duplicate section names', () => { expect(businessSchema.safeParse({...raw,slug:'../../evil'}).success).toBe(false); expect(businessSchema.safeParse({...raw,sections:{...b.sections,order:['faq','faq']}}).success).toBe(false); });
});

describe('Universal module rules', () => {
  it('has exactly 20 distinct module controls', () => { expect(moduleNames).toHaveLength(20); expect(new Set(moduleNames).size).toBe(20); });
  it.each(moduleNames)('allows independently disabling %s', (name) => { expect(moduleVisible({...b,sections:{...b.sections,enabled:{[name]:false}}},name)).toBe(false); });
  it('hides optional modules with no supplied information even when enabled', () => { for (const name of ['trustBar','beforeAfter','ourWork','reviews','team','pricing','offers'] as const) expect(moduleVisible(b,name)).toBe(false); });
  it('rejects unknown controls instead of silently ignoring typos', () => { expect(businessSchema.safeParse({...raw,sections:{...raw.sections,enabled:{trustBarr:true}}}).success).toBe(false); });
  it('rejects negative prices', () => { expect(businessSchema.safeParse({...raw,content:{...raw.content,pricing:[{name:'Test package',description:'Fixture',amount:-1,qualifier:'per visit'}]}}).success).toBe(false); });
  it('requires a source link for trust indicators', () => { expect(businessSchema.safeParse({...raw,content:{...raw.content,trustBar:[{label:'Fixture',value:'5'}]}}).success).toBe(false); });
  it('filters illustrative before/after photos, portfolio and team photos', () => {
    const photo={src:'/fixture.jpg',alt:'Test image',illustrative:true};
    const test={...b,content:{...b.content,beforeAfter:[{title:'Test pair',description:'Fixture',before:photo,after:{...photo,illustrative:false}}],ourWork:[{title:'Test work',description:'Fixture',image:photo}],team:[{name:'Test member',role:'Fixture',bio:'Fixture',image:photo}]}};
    expect(moduleVisible(test,'beforeAfter')).toBe(false);expect(moduleVisible(test,'ourWork')).toBe(false);expect(moduleVisible(test,'team')).toBe(false);
  });
  it('enables authentic before/after, portfolio and team images', () => {
    const photo={src:'/fixture.jpg',alt:'Test image',illustrative:false};
    const test={...b,content:{...b.content,beforeAfter:[{title:'Test pair',description:'Fixture',before:photo,after:photo}],ourWork:[{title:'Test work',description:'Fixture',image:photo}],team:[{name:'Test member',role:'Fixture',bio:'Fixture',image:photo}]}};
    expect(moduleVisible(test,'beforeAfter')).toBe(true);expect(moduleVisible(test,'ourWork')).toBe(true);expect(moduleVisible(test,'team')).toBe(true);
  });
  it('shows only offers within their validity interval', () => {
    const offer={title:'Fixture',description:'Fixture',terms:'Fixture',startsAt:'2026-12-17T00:00:00Z',expiresAt:'2026-12-20T00:00:00Z'};
    const test={...b,content:{...b.content,offers:[offer]}};
    expect(activeOffers(test,Date.parse('2026-12-16T00:00:00Z'))).toHaveLength(0);
    expect(activeOffers(test,Date.parse('2026-12-17T00:00:00Z'))).toHaveLength(1);
    expect(activeOffers(test,Date.parse('2026-12-20T00:00:00Z'))).toHaveLength(0);
  });
});
