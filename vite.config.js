import { defineConfig } from 'vite';
import { readFileSync, writeFileSync, unlinkSync, readdirSync } from 'fs';
import { resolve, join } from 'path';

function inlineCSSPlugin() {
  return {
    name: 'inline-css',
    closeBundle() {
      const outDir = resolve('dist');
      const htmlPath = join(outDir, 'index.html');
      const assets = readdirSync(join(outDir, 'assets')).filter(f => f.endsWith('.css'));
      if (!assets.length) return;
      const cssPath = join(outDir, 'assets', assets[0]);
      const html = readFileSync(htmlPath, 'utf-8');
      const css = readFileSync(cssPath, 'utf-8');
      const updated = html.replace(
        /<link rel="stylesheet"[^>]*>/,
        `<style>${css}</style>`
      );
      writeFileSync(htmlPath, updated);
      unlinkSync(cssPath);
    },
  };
}

export default defineConfig({
  server: { host: true, port: 3000 },
  build: {
    target: 'esnext',
    cssCodeSplit: false,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['gsap', 'gsap/ScrollTrigger', 'lenis'],
        },
      },
    },
  },
  plugins: [inlineCSSPlugin()],
});
