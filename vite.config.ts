import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base: './' дозволяє сайту працювати на GitHub Pages за адресою /career/
export default defineConfig({
  base: './',
  plugins: [react()],
})
