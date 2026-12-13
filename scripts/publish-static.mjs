import { copyFile, cp, mkdir, readdir, rename, unlink } from 'node:fs/promises'

// The Hostinger Git integration can serve the checkout without running Vite.
// Keep the root and the standalone distribution on the same production build.
await rename('dist/app.html', 'dist/index.html')
await cp('public', 'dist/public', { recursive: true })
await mkdir('assets', { recursive: true })
const files = await readdir('dist/assets')
for (const file of files) await copyFile('dist/assets/' + file, 'assets/' + file)
await copyFile('dist/index.html', 'index.html')

// Only retire previously generated Vite assets in this dedicated directory.
for (const file of await readdir('assets')) {
  if (!files.includes(file) && /-[\w-]{8}\.(js|css|woff2|webp|png)$/.test(file)) {
    await unlink('assets/' + file)
  }
}
