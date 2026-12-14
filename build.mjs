import { copyFile, cp, mkdir, rm } from 'node:fs/promises';

const source = new URL('./birthday/', import.meta.url);
const output = new URL('./dist/', import.meta.url);
const assets = new URL('birthday/', output);

// Only replace generated assets. Renamed scripts must not survive a rebuild.
await mkdir(output, { recursive: true });
await Promise.all([
  rm(assets, { recursive: true, force: true }),
  rm(new URL('ascii.html', output), { force: true })
]);
await Promise.all([
  copyFile(new URL('index.html', import.meta.url), new URL('index.html', output)),
  cp(source, assets, { recursive: true })
]);
