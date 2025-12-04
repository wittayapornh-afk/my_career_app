import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: true,      // ให้ Docker มองเห็น
    port: 5173,      // พอร์ตที่ใช้
    watch: {
      usePolling: true  // <--- พระเอกของเรา! สั่งให้จ้องไฟล์ตลอดเวลา
    }
  }
})