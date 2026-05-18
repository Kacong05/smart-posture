import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';
import react from '@vitejs/plugin-react-swc';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
    plugins: [
        react(),
        laravel({
            input: ['resources/css/app.css', 'resources/js/main.jsx'],
            // Tanpa vite-plugin-full-reload: update JS/CSS lewat HMR + React Fast Refresh
            // (bukan reload seluruh halaman). Ubah Blade? refresh manual (F5).
            refresh: false,
        }),
        tailwindcss(),
    ],
    server: {
        host: '0.0.0.0',
        port: 5173,
        strictPort: true,
        cors: true,
        origin: 'http://localhost:5173',
        hmr: {
            host: 'localhost',
            protocol: 'ws',
        },
        watch: {
            ignored: ['**/storage/**', '**/bootstrap/cache/**'],
        },
    },
});
