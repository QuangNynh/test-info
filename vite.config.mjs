import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import jsconfigPaths from 'vite-jsconfig-paths'

export default defineConfig(() => {
  const env = loadEnv('', process.cwd(), '')
  return {
    build: {
      sourcemap: true // Enables source map generation
    },
    plugins: [
      react({
        include: '**/*.jsx'
      }),
      jsconfigPaths()
    ],
    base: env.VITE_BASE_URL,
    define: {
      global: 'window'
    },
    server: {
      port: 8080,
      host: '0.0.0.0',
      proxy: {
        '/api/v1': {
          target: env.BACKEND_URL,
          changeOrigin: true,
          secure: false
        },
        '/companion': {
          target: env.VITE_COMPANION_URL,
          changeOrigin: true,
          secure: false
        }
      },
      allowedHosts: true
    },
    preview: {
      open: true,
      port: 8080
    }
  }
})
