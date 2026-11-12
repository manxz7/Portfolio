import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import admin from './admin/vite-plugin-admin.js'

// https://vite.dev/config/
export default defineConfig({
  // admin() only runs on `npm run dev` — see admin/vite-plugin-admin.js
  plugins: [react(), admin()],
})
