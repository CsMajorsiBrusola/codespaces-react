import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
  },

  content: {
    safelist: [
      'bg-emerald-600',
      'bg-amber-500',
      'bg-indigo-600',
      'bg-rose-600',
      'shadow-emerald-100',
      'shadow-amber-100',
      'shadow-indigo-100',
      'shadow-rose-100',
      'text-emerald-500',
      'text-amber-500'
    ]
  }
})
