import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { type Connect, defineConfig, type Plugin } from 'vite'

const fromRoot = (path: string) => fileURLToPath(new URL(path, import.meta.url))

/**
 * Vercel sends /2 to /2/ (and /case-study to /case-study/) (see trailingSlash in vercel.json). This does the same locally, so
 * the dev server and `vite preview` match production instead of serving the root page.
 */
function directionTrailingSlash(): Plugin {
  const redirect: Connect.NextHandleFunction = (req, res, next) => {
    const [path, query = ''] = (req.url ?? '').split('?')
    if (path === '/2' || path === '/3' || path === '/case-study') {
      res.statusCode = 308
      res.setHeader('Location', `${path}/${query ? `?${query}` : ''}`)
      res.end()
      return
    }
    next()
  }
  return {
    name: 'direction-trailing-slash',
    configureServer: (server) => void server.middlewares.use(redirect),
    configurePreviewServer: (server) => void server.middlewares.use(redirect),
  }
}

/*
  One site, three design directions, each its own page:
    /    the step-by-step hero   (src/directions/steps)
    /2/  the bridge hero         (src/directions/bridge)
    /3/  the globe hero          (src/directions/globe)
  and the case study that explains them:
    /case-study/                 (src/case-study)
  See docs/architecture.md.
*/
export default defineConfig({
  plugins: [react(), directionTrailingSlash()],
  resolve: {
    alias: {
      '@shared': fromRoot('./src/shared'),
      '@mono': fromRoot('./src/mono'),
    },
  },
  build: {
    // three.js (about 600 kB) is already its own chunk, loaded only on /3/
    chunkSizeWarningLimit: 700,
    rollupOptions: {
      input: {
        steps: fromRoot('./index.html'),
        bridge: fromRoot('./2/index.html'),
        globe: fromRoot('./3/index.html'),
        caseStudy: fromRoot('./case-study/index.html'),
      },
    },
  },
})
