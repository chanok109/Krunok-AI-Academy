import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: './',
  // เลขรุ่นของการ build ใช้ต่อท้ายลิงก์ใบความรู้ (src/services/sheetUrl.js)
  define: { __BUILD_ID__: JSON.stringify(Date.now().toString(36)) },
  server: {
    port: 5173,
    open: false
  }
});
