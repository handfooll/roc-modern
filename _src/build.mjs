// node roc-modern-src/build.mjs -> roc-modern/ (reads the client repo's content and images, never writes there)
import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync, copyFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { page } from './page.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const repo = process.env.ROC_REPO || join(homedir(), 'Developer/Projects/market-research/publish/roc-xiamen-draft');
const out = join(here, '..', 'roc-modern');
const t = JSON.parse(readFileSync(join(repo, 'content/ru.json'), 'utf8'));
const unis = JSON.parse(readFileSync(join(repo, 'content/universities.json'), 'utf8'));

rmSync(out, { recursive: true, force: true });
mkdirSync(out);
writeFileSync(join(out, 'index.html'), page(t, unis));
for (const f of ['tokens.css', 'style.css', 'app.js']) copyFileSync(join(here, f), join(out, f));
cpSync(join(repo, 'src/img'), join(out, 'img'), { recursive: true });
copyFileSync(join(repo, 'src/favicon.png'), join(out, 'favicon.png'));
console.log(`built ${out} (${unis.length} universities)`);
