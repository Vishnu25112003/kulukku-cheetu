import react from '@vitejs/plugin-react'
import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import { defineConfig, type Plugin } from 'vite'

/** After the build, writes dist/sw.js listing every built file so the app works offline. */
function serviceWorker(): Plugin {
  let root = ''
  let outDir = ''
  const walk = (dir: string): string[] =>
    readdirSync(dir).flatMap((name) => {
      const path = join(dir, name)
      return statSync(path).isDirectory() ? walk(path) : [path]
    })

  return {
    name: 'chitpick-service-worker',
    apply: 'build',
    configResolved(config) {
      root = config.root
      outDir = resolve(config.root, config.build.outDir)
    },
    closeBundle() {
      const files = walk(outDir)
        .map((f) => relative(outDir, f).replaceAll('\\', '/'))
        // browsers that can run this app use the .woff2 fonts; skip the older .woff copies
        .filter((f) => f !== 'sw.js' && !f.endsWith('.woff') && !f.endsWith('.map'))
        .sort()
      // character models come in a high and a low version; each device caches only the one it
      // loads (the fetch handler stores it), instead of downloading both up front
      const urls = ['/', ...files.filter((f) => !/character-.*\.glb$/.test(f)).map((f) => `/${f}`)]
      // version changes when any file's name or content does, so updates always reach users
      const hash = createHash('sha1')
      for (const f of files) hash.update(f).update(readFileSync(join(outDir, f)))
      const version = hash.digest('hex').slice(0, 10)
      const sw = readFileSync(resolve(root, 'sw-template.js'), 'utf8')
        .replace('__VERSION__', version)
        .replace('__PRECACHE__', JSON.stringify(urls, null, 2))
      writeFileSync(join(outDir, 'sw.js'), sw)
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), serviceWorker()],
  server: { host: true },
})
