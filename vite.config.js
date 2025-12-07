import { defineConfig } from 'vite';
import { viteStaticCopy } from 'vite-plugin-static-copy';
import path from 'path';
export default defineConfig({
    build: {
        outDir: 'dist',
        rollupOptions: {
            input: {
                content: path.resolve(__dirname, 'src/content/index.ts'),
            },
            output: {
                entryFileNames: '[name].js',
                format: 'iife',
            },
        },
        minify: false,
        sourcemap: true,
    },
    plugins: [
        viteStaticCopy({
            targets: [
                {
                    src: 'public/manifest.json',
                    dest: '.',
                },
                {
                    src: 'public/icons/*',
                    dest: 'icons',
                },
                {
                    src: 'src/styles/content.css',
                    dest: '.',
                },
            ],
        }),
    ],
});
