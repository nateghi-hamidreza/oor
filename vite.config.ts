import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  base: './', // so it also works in a folder, such as /oor/
  plugins: [react()],
})
