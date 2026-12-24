import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

const repoName = process.env.GITHUB_REPOSITORY?.split('/')[1];
const base = process.env.GITHUB_ACTIONS && repoName ? `/${repoName}/` : '/';

export default defineConfig({
  base,
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg', 'tai-lieu-drive.csv'],
      manifest: {
        name: 'IELTS Mastery',
        short_name: 'IELTS',
        description: 'Tự học IELTS mỗi ngày một buổi: từ vựng, nghe audio thật, bài học và đề thi.',
        theme_color: '#eef3f7',
        background_color: '#eef3f7',
        display: 'standalone',
        orientation: 'any',
        start_url: '.',
        icons: [
          {
            src: 'icon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,csv}'],
        maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
      },
    }),
  ],
  // Thư mục audio trên máy có hàng nghìn file, không cần theo dõi.
  server: { watch: { ignored: ['**/local-packs/**'] } },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'lucide-react', '@supabase/supabase-js', 'papaparse'],
        },
      },
    },
  },
});
