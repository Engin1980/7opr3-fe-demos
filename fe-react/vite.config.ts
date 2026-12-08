import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Port musí odpovídat app.cors.allowed-origins v backendu (http://localhost:5173).
  server: { port: 5173, strictPort: true },
})
