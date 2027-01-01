#!/usr/bin/env node
// Checks apps.json: every app has the fields the README needs, links point at this owner's repos and sites,
// names are unique, categories exist, and each app has a thumbnail in thumbs/. No network calls.
import { existsSync, readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const { apps, categories } = JSON.parse(readFileSync(join(root, 'apps.json'), 'utf8'));
const problems = [];
const bad = (m) => problems.push(m);
const cats = new Set(categories.map((c) => c.id));
const seen = new Set();
if (!apps.length) bad('apps.json has no apps');
for (const a of apps) {
  const at = a.name || '(no name)';
  for (const k of ['name', 'title', 'description', 'category', 'site', 'demo', 'video', 'code']) if (!a[k]) bad(`${at}: missing ${k}`);
  if (!/^[a-z0-9-]+$/.test(a.name || '')) bad(`${at}: name must be lower-case letters, digits and dashes`);
  if (seen.has(a.name)) bad(`${at}: listed twice`);
  seen.add(a.name);
  if (!cats.has(a.category)) bad(`${at}: unknown category ${a.category}`);
  const site = `https://asimcreative.github.io/${a.name}/`;
  if (a.site !== site) bad(`${at}: site should be ${site}`);
  if (!String(a.demo).startsWith(site)) bad(`${at}: demo link is not on the app's site`);
  if (a.video !== `${site}docs/demo.mp4`) bad(`${at}: video should be ${site}docs/demo.mp4`);
  if (a.code !== `https://github.com/asimcreative/${a.name}`) bad(`${at}: code link is wrong`);
  if ((a.description || '').length > 120) bad(`${at}: description is longer than 120 characters`);
  const t = join(root, 'thumbs', `${a.name}.jpg`);
  if (!existsSync(t)) bad(`${at}: missing thumbs/${a.name}.jpg`);
  else if (statSync(t).size > 150000) bad(`${at}: thumbs/${a.name}.jpg is over 150 KB`);
}
if (problems.length) { console.error(problems.join('\n')); console.error(`${problems.length} problem(s)`); process.exit(1); }
console.log(`ok: ${apps.length} apps in ${new Set(apps.map((a) => a.category)).size} categories checked`);
