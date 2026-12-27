// Makes the app icons for the desktop app and the Android app from the game's
// SVG art. Run with: npm run icons

import sharp from 'sharp';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const favicon = readFileSync(path.join(root, 'favicon.svg'));
const foreground = readFileSync(path.join(root, 'android', 'icon-foreground.svg'));

async function render(svg, size) {
  return sharp(svg, { density: 600 }).resize(size, size).png().toBuffer();
}

function write(dir, name, data) {
  mkdirSync(dir, { recursive: true });
  writeFileSync(path.join(dir, name), data);
}

// Desktop icon: a 512px PNG and a Windows .ico with one 256px PNG image.
const desktopIcon = await render(favicon, 512);
write(path.join(root, 'desktop'), 'icon.png', desktopIcon);

const icoPng = await render(favicon, 256);
const icoHeader = Buffer.alloc(6);
icoHeader.writeUInt16LE(0, 0); // reserved
icoHeader.writeUInt16LE(1, 2); // type: icon
icoHeader.writeUInt16LE(1, 4); // one image
const icoEntry = Buffer.alloc(16);
icoEntry.writeUInt8(0, 0); // width 0 means 256
icoEntry.writeUInt8(0, 1); // height 0 means 256
icoEntry.writeUInt8(0, 2); // palette colors
icoEntry.writeUInt8(0, 3); // reserved
icoEntry.writeUInt16LE(1, 4); // color planes
icoEntry.writeUInt16LE(32, 6); // bits per pixel
icoEntry.writeUInt32LE(icoPng.length, 8);
icoEntry.writeUInt32LE(22, 12); // offset: header 6 + entry 16
write(path.join(root, 'desktop'), 'icon.ico', Buffer.concat([icoHeader, icoEntry, icoPng]));

// Android launcher icons: classic icons for older phones, adaptive foreground for newer ones.
const densities = [
  ['mdpi', 48, 108],
  ['hdpi', 72, 162],
  ['xhdpi', 96, 216],
  ['xxhdpi', 144, 324],
  ['xxxhdpi', 192, 432],
];
for (const [density, legacySize, adaptiveSize] of densities) {
  write(path.join(root, 'android', 'res', `mipmap-${density}`), 'ic_launcher.png', await render(favicon, legacySize));
  write(path.join(root, 'android', 'res', `drawable-${density}`), 'ic_launcher_foreground.png', await render(foreground, adaptiveSize));
}

console.log('Wrote desktop/icon.png, desktop/icon.ico, and Android launcher icons.');
