import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // Relative asset paths, so a built copy of the page works from any directory it is served
  // from rather than assuming it owns the domain root.
  base: './',
  plugins: [react()],
})
