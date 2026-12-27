// Builds the desktop app packages for Linux and Windows (x64).
// Usage: node scripts/desktop-build.mjs [linux] [win]
// Output: release/MossAndMellow-<version>-linux-x64.tar.gz and
//         release/MossAndMellow-<version>-win-x64.zip

import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { packager } from '@electron/packager';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const release = path.join(root, 'release');
const out = path.join(release, 'desktop');
const stage = path.join(release, 'stage');
const pkg = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8'));
const version = pkg.version;

const wanted = process.argv.slice(2).filter((arg) => !arg.startsWith('-'));
const buildLinux = wanted.length === 0 || wanted.includes('linux');
const buildWin = wanted.length === 0 || wanted.includes('win');

function fail(message) {
  console.error(`Desktop build failed: ${message}`);
  process.exit(1);
}

// 1. Fresh game build.
execFileSync(process.execPath, [path.join(root, 'scripts', 'build.mjs')], { stdio: 'inherit' });

for (const file of ['desktop/main.cjs', 'desktop/serve.cjs', 'desktop/icon.png']) {
  if (!existsSync(path.join(root, file))) fail(`missing ${file} (run "npm run icons" first)`);
}

// 2. Stage a small app folder; the game itself is added as an extra resource.
rmSync(stage, { recursive: true, force: true });
mkdirSync(stage, { recursive: true });
for (const file of ['main.cjs', 'serve.cjs', 'icon.png']) {
  cpSync(path.join(root, 'desktop', file), path.join(stage, file));
}
writeFileSync(
  path.join(stage, 'package.json'),
  `${JSON.stringify(
    {
      name: 'moss-and-mellow',
      productName: 'Moss & Mellow',
      version,
      description: 'Moss & Mellow - a cozy idle bud farm and shop game.',
      main: 'main.cjs',
      author: 'Moss & Mellow',
      license: 'UNLICENSED',
      private: true,
    },
    null,
    2,
  )}\n`,
);

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
mkdirSync(release, { recursive: true });

const common = {
  dir: stage,
  out,
  overwrite: true,
  asar: true,
  prune: true,
  appVersion: version,
  buildVersion: '1.0.0',
  extraResource: [path.join(root, 'dist')],
};

const targets = [];
if (buildLinux) {
  targets.push({
    platform: 'linux',
    arch: 'x64',
    name: 'moss-and-mellow',
    executableName: 'moss-and-mellow',
    icon: path.join(root, 'desktop', 'icon.png'),
    category: 'Game',
  });
}
if (buildWin) {
  targets.push({
    platform: 'win32',
    arch: 'x64',
    name: 'moss-and-mellow',
    executableName: 'MossAndMellow',
    icon: path.join(root, 'desktop', 'icon.ico'),
    win32metadata: {
      CompanyName: 'Moss & Mellow',
      FileDescription: 'Moss & Mellow',
      ProductName: 'Moss & Mellow',
      InternalName: 'MossAndMellow',
      OriginalFilename: 'MossAndMellow.exe',
    },
  });
}

for (const target of targets) {
  const appPaths = await packager({ ...common, ...target });
  const appDir = appPaths[0];
  console.log(`Packaged ${target.platform}: ${path.relative(root, appDir)}`);

  if (target.platform === 'linux') {
    const archive = path.join(release, `MossAndMellow-${version}-linux-x64.tar.gz`);
    rmSync(archive, { force: true });
    execFileSync('tar', ['-czf', archive, '-C', out, path.basename(appDir)], { stdio: 'inherit' });
    console.log(`Wrote ${path.relative(root, archive)}`);
  } else {
    const archive = path.join(release, `MossAndMellow-${version}-win-x64.zip`);
    rmSync(archive, { force: true });
    execFileSync('zip', ['-qr', archive, path.basename(appDir)], { stdio: 'inherit', cwd: out });
    console.log(`Wrote ${path.relative(root, archive)}`);
  }
}

// 3. Keep only the archives; the unpacked folders and the stage are temporary.
rmSync(out, { recursive: true, force: true });
rmSync(stage, { recursive: true, force: true });
