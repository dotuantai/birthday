import { copyFile, cp, mkdir } from 'node:fs/promises';

// Keep the original cake at index.html in the source folder.
await mkdir('dist', { recursive: true });
await Promise.all([
  copyFile('birthday.html', 'dist/index.html'),
  copyFile('index.html', 'dist/ascii.html'),
  cp('birthday', 'dist/birthday', { recursive: true })
]);
