import { readdir, readFile, writeFile, mkdir, copyFile } from 'node:fs/promises';
import { resolve, basename } from 'node:path';
import { businessSchema, isExpired, type Business } from '../src/lib/business-schema';
const root = resolve('src/data/businesses');
async function readConfigs(folder: string) {
  const names = (await readdir(folder)).filter(n => n.endsWith('.json')).sort();
  return Promise.all(names.map(async name => ({ name, data: JSON.parse(await readFile(resolve(folder, name), 'utf8')) as unknown })));
}
function validate(entries: {name: string; data: unknown}[]) {
  const slugs = new Set<string>();
  return entries.map(e => {
    const parsed = businessSchema.safeParse(e.data);
    if (!parsed.success) throw new Error(`${e.name}: ${parsed.error.message}`);
    if (slugs.has(parsed.data.slug)) throw new Error(`Duplicate slug: ${parsed.data.slug}`);
    slugs.add(parsed.data.slug);
    return {...e, data: parsed.data};
  });
}
function merge(target: unknown, patch: unknown): unknown {
  if (patch === null || typeof patch !== 'object' || Array.isArray(patch)) return patch;
  const out = {...(target && typeof target === 'object' && !Array.isArray(target) ? target : {})} as Record<string,unknown>;
  for (const [key,value] of Object.entries(patch)) { if (['__proto__','constructor','prototype'].includes(key)) throw new Error('Unsafe patch key'); out[key] = merge(out[key],value); }
  return out;
}
async function manifest(entries: {name: string; data: Business}[]) {
  const base = (process.env['PREVIEW_BASE_URL'] ?? 'http://localhost:8080').replace(/\/$/,'');
  await mkdir('reports',{recursive:true});
  const rows = entries.map(({data:b}) => ({name:b.business.name,slug:b.slug,url:`${base}/demo/${b.slug}`,mode:b.mode,status:isExpired(b,Date.now()) ? 'expired' : 'valid',expiresAt:b.demo.expiresAt}));
  await writeFile('reports/businesses-manifest.json',JSON.stringify(rows,null,2)+'\n');
  rows.forEach(r=> console.log(`${r.status.padEnd(8)} ${r.url}`));
}
async function main() {
  const [command='validate',arg] = process.argv.slice(2);
  const dry = process.argv.includes('--dry-run');
  const current = await readConfigs(root);
  if (command === 'validate') { const entries=validate(current); await manifest(entries); console.log(`Validated ${entries.length} businesses.`); return; }
  if (command === 'patch') {
    if (!arg || arg.startsWith('--')) throw new Error('Usage: bun run businesses patch patch.json [--dry-run]');
    const patch:unknown=JSON.parse(await readFile(resolve(arg),'utf8'));
    if (!patch || typeof patch !== 'object' || Array.isArray(patch)) throw new Error('Patch must be a JSON object.');
    const updated=validate(current.map(e=>({...e,data:merge(e.data,patch)})));
    if (!dry) for (const e of updated) await writeFile(resolve(root,e.name),JSON.stringify(e.data,null,2)+'\n');
    console.log(`${dry?'Would update':'Updated'} ${updated.length} files. Arrays are replaced, not appended.`);
    if (!dry) await manifest(updated);
    return;
  }
  if (command === 'import') {
    if (!arg) throw new Error('Usage: bun run businesses import folder [--dry-run]');
    const incoming=await readConfigs(resolve(arg));
    for (const e of incoming) if (current.some(c=>c.name===e.name)) throw new Error(`File already exists: ${e.name}`);
    const entries=validate([...current,...incoming]);
    if (!dry) for (const e of incoming) await copyFile(resolve(arg,e.name),resolve(root,basename(e.name)));
    console.log(`${dry?'Would import':'Imported'} ${incoming.length} files.`);
    if (!dry) await manifest(entries);
    return;
  }
  throw new Error('Commands: validate | patch <file> [--dry-run] | import <folder> [--dry-run]');
}
main().catch(e=>{console.error(e instanceof Error ? e.message : String(e));process.exitCode=1;});
