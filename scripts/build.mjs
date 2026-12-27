import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const files = ['index.html', 'styles.css', 'game.js', 'engine.js', 'favicon.svg', 'assets'];

for (const file of files) {
  if (!existsSync(path.join(root, file))) {
    console.error(`Build failed: missing ${file}`);
    process.exit(1);
  }
}

for (const script of ['engine.js', 'game.js', 'server.mjs', 'worker.js']) {
  execFileSync(process.execPath, ['--check', path.join(root, script)], { stdio: 'inherit' });
}

rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });

let bytes = 0;
for (const file of files) {
  const source = path.join(root, file);
  const target = path.join(dist, file);
  cpSync(source, target, { recursive: true });
  const info = statSync(source);
  if (info.isDirectory()) {
    const { readdirSync } = await import('node:fs');
    const walk = (dir) => readdirSync(dir, { withFileTypes: true }).reduce((sum, entry) => {
      const full = path.join(dir, entry.name);
      return sum + (entry.isDirectory() ? walk(full) : statSync(full).size);
    }, 0);
    bytes += walk(source);
  } else {
    bytes += info.size;
  }
}

// Stamp the built CSS, game, and engine files with a content hash so browsers never keep an old copy after a deploy.
const version = createHash('sha256')
  .update(readFileSync(path.join(dist, 'styles.css')))
  .update(readFileSync(path.join(dist, 'game.js')))
  .update(readFileSync(path.join(dist, 'engine.js')))
  .digest('hex')
  .slice(0, 10);
const htmlPath = path.join(dist, 'index.html');
const html = readFileSync(htmlPath, 'utf8')
  .replace('href="styles.css"', `href="styles.css?v=${version}"`)
  .replace('src="game.js"', `src="game.js?v=${version}"`);
writeFileSync(htmlPath, html);
const gamePath = path.join(dist, 'game.js');
const game = readFileSync(gamePath, 'utf8').replace("from './engine.js'", `from './engine.js?v=${version}'`);
writeFileSync(gamePath, game);

console.log(`Built Moss & Mellow into dist/ (${(bytes / 1024).toFixed(1)} KB, ${files.length} entries, v${version}).`);
