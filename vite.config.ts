import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// Çıktı tek bir dist/index.html dosyasıdır; çift tıklayarak da açılır.
export default defineConfig({ plugins: [react(), tailwindcss(), viteSingleFile()] });
