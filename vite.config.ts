import {defineConfig} from 'vite';import react from '@vitejs/plugin-react';
// base './' makes all asset paths relative, so it works under /<repo-name>/ on GitHub Pages
export default defineConfig({base:'./',plugins:[react()]});
