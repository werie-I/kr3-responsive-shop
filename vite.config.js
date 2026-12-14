import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';
import { readdirSync } from 'node:fs';
const pages = readdirSync(process.cwd()).filter(file => file.endsWith('.html'));
export default defineConfig({ base: './', plugins: [react()], build: { rollupOptions: { input: Object.fromEntries(pages.map(file => [file.replace('.html',''), resolve(process.cwd(), file)])) } } });
