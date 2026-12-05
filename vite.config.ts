import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { publicPagesPlugin } from './scripts/public-pages';
import { sharedOfflinePlugin } from './scripts/shared-offline-plugin';
export default defineConfig({ plugins: [react(),publicPagesPlugin(),sharedOfflinePlugin()], build: { chunkSizeWarningLimit: 700 } });
