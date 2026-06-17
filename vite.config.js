import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: { port: 5181 },
  resolve: {
    // GSAP is a singleton — keep one instance across app + @studio/* packages
    dedupe: ['gsap'],
  },
})
