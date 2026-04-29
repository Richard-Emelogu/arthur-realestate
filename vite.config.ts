import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [tailwindcss()],
  build: {
    rollupOptions: {
      input: {
        main:     'index.html',
        listings: 'listings.html',
        about:    'about.html',
        contact:  'contact.html',
        admin:    'admin.html',
      }
    }
  }
})
