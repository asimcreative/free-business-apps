#!/usr/bin/env node
// Builds README.md from apps.json. Usage: node scripts/build.mjs [--check]
// --check exits with an error when README.md is not what apps.json would produce.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const data = JSON.parse(readFileSync(join(root, 'apps.json'), 'utf8'));
const { apps, categories } = data;
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9 -]/g, '').trim().replace(/ +/g, '-');
const n = apps.length;
const COLS = 3;

const groups = categories
  .map((c) => ({ ...c, items: apps.filter((a) => a.category === c.id) }))
  .filter((g) => g.items.length);

const forWhom = groups.length > 1 ? `small businesses, in ${groups.length} groups so far: ${groups.map((g) => g.name).join(', ')}` : groups[0].name.toLowerCase();

const card = (a) => `<td width="33%" valign="top">
<a href="${a.demo}"><img src="thumbs/${a.name}.jpg" alt="${esc(a.title)}: screenshot of the live demo" width="100%"></a><br>
<b><a href="${a.demo}">${esc(a.title)}</a></b><br>
${esc(a.description)}<br>
<a href="${a.demo}">Live demo</a> · <a href="${a.video}">Video</a> · <a href="${a.code}">Code</a>
</td>`;

const table = (items) => {
  const rows = [];
  for (let i = 0; i < items.length; i += COLS) rows.push(items.slice(i, i + COLS));
  return `<table>\n${rows.map((r) => `<tr>\n${r.map(card).join('\n')}\n</tr>`).join('\n')}\n</table>`;
};

const readme = `# Free Business Apps

**${n} free, open-source business apps for ${forWhom}. Every app has a live demo you can try in your browser, a short video and the full code under the MIT license.**

[![Apps: ${n}](https://img.shields.io/badge/apps-${n}-123b5c.svg)](#all-apps) [![CI](https://github.com/asimcreative/free-business-apps/actions/workflows/ci.yml/badge.svg)](https://github.com/asimcreative/free-business-apps/actions/workflows/ci.yml) [![No sign-up](https://img.shields.io/badge/sign--up-not%20needed-555.svg)](#what-every-app-has) [![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

**[Search all apps on the website](https://asimcreative.github.io/apps/)** · **[What every app has](#what-every-app-has)** · **[All apps](#all-apps)**

More apps are added as each one is finished. Star or watch this repo to see them as they come.

## What every app has

- **A live demo in the browser.** Open it and use every screen at once. Sample data loads on the first visit, and there is no sign-up and no install.
- **Real screenshots and a short video.** The video has no sound and has subtitles, so you can watch it anywhere.
- **Plain HTML, CSS and JavaScript.** No build step and no server code. Download the repo, start any static file server, and it runs.
- **Data stays in your browser.** The demos save to localStorage. Nothing is sent to a server.
- **MIT license.** Use the code for your own business or for client work, change it and sell what you build with it.

## Who it is for

Business owners who want to see how a system would work in their place before they pay for one. Developers and freelancers who build systems for small businesses and want a working starting point. Students who want real projects to study and extend.

## All apps

${groups.map((g) => `- [${g.name}](#${slug(g.name)}) (${g.items.length})`).join('\n')}

${groups.map((g) => `### ${g.name}\n\n${table(g.items)}`).join('\n\n')}

## Run an app on your own computer

1. Clone the app's repository, for example \`git clone https://github.com/asimcreative/${apps[0]?.name ?? 'restaurant-qr-ordering'}.git\`
2. In the folder, start any static file server, for example \`python -m http.server 8000\`
3. Open \`http://localhost:8000/\` in your browser.

Each app's README says which file holds its sample data and settings.

## Suggest an app

Is there a business system you want to see here? [Open an issue](https://github.com/asimcreative/free-business-apps/issues/new) with the kind of business and the three or four screens it needs. Problems with one app go to that app's own repository.

## About this list

This list is built from [apps.json](apps.json) by \`node scripts/build.mjs\`, and \`npm test\` checks that the two match. The apps are made by [Muhammad Asim Saleem](https://www.asimsaleem.dev).

## License

[MIT](LICENSE). Each app has its own MIT license in its repository.
`;

const file = join(root, 'README.md');
if (process.argv.includes('--check')) {
  let cur = '';
  try { cur = readFileSync(file, 'utf8'); } catch {}
  if (cur !== readme) { console.error('README.md is out of date: run node scripts/build.mjs'); process.exit(1); }
  console.log(`README.md is up to date (${n} apps)`);
} else {
  writeFileSync(file, readme);
  console.log(`README.md written (${n} apps in ${groups.length} groups)`);
}
