import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Allow the dev site to be opened through a tunnel (ngrok sharing
    // with teammates). Without this, Vite blocks any non-localhost
    // host name ('Blocked request. This host ... is not allowed').
    // true = accept any host; fine for a local student project demo —
    // the unguessable tunnel link is the practical access control.
    allowedHosts: true,
    // Same-origin API: the page calls /api/... on its own host and Vite
    // forwards those calls to the backend. One ngrok tunnel on 5173
    // then shares the whole project (site + API) on a single link —
    // ngrok's free plan gives an account only ONE public address, so a
    // second tunnel for port 8000 cannot run at the same time.
    proxy: {
      '/api': 'http://localhost:8000',
    },
  },
})
