import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { QuoteModule, UniversalSection } from '@/components/universal-sections';
import { businessSchema } from '@/lib/business-schema';
import raw from '@/data/businesses/evergreen-cleaning-austin.json';
const base=businessSchema.parse(raw);
const image={src:'/test.jpg',alt:'Test photo',illustrative:false};
const b={...base,content:{...base.content,
 trustBar:[{label:'Fixture indicator',value:'Verified test value',sourceUrl:'https://example.com/source'}],
 beforeAfter:[{title:'Fixture comparison',description:'Test description',before:image,after:image}],
 ourWork:[{title:'Fixture project',description:'Test description',image}],
 team:[{name:'Fixture member',role:'Test role',bio:'Test biography',image}],
 pricing:[{name:'Fixture package',description:'Test description',amount:150,currency:'USD',qualifier:'Per test visit',features:['Test inclusion']}],
 offers:[{title:'Fixture promotion',description:'Test description',terms:'Test terms',startsAt:null,expiresAt:'2027-01-01T00:00:00Z'}]}};
afterEach(cleanup);
describe('Universal sections rendering',()=>{
 it.each(['trustBar','beforeAfter','ourWork','team','pricing','offers','quoteForm'])('renders configured %s',name=>{
  const {container}=render(<UniversalSection name={name} b={b} now={Date.parse('2026-12-16T00:00:00Z')} quoteButton={()=><button>Test quote</button>}/>);
  expect(container.querySelector('section')).not.toBeNull();
 });
 it('keeps all demo quote inputs disabled',()=>{render(<QuoteModule b={b}/>);expect(screen.getByRole('textbox',{name:'Your name'})).toBeDisabled();expect(screen.getByRole('textbox',{name:'Phone number'})).toBeDisabled();expect(screen.getByRole('textbox',{name:'ZIP code'})).toBeDisabled();expect(screen.getByRole('button',{name:'Requests disabled in this preview'})).toBeDisabled();});
 it('uses the configured production destination without fake submission',()=>{render(<QuoteModule b={{...b,mode:'production',contact:{...b.contact,quoteUrl:'https://example.com/quote'}}}/>);expect(screen.getByRole('link',{name:'Continue to request a quote'})).toHaveAttribute('href','https://example.com/quote');expect(screen.queryByRole('textbox')).not.toBeInTheDocument();});
});
