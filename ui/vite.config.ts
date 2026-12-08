import adapter from '@sveltejs/adapter-node';
import { sveltekit } from '@sveltejs/kit/vite';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import tailwindcss from '@tailwindcss/vite';
import basicSsl from '@vitejs/plugin-basic-ssl';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: await Promise.all([
    tailwindcss(),
    sveltekit({
      experimental: {
        remoteFunctions: true,
      },
      compilerOptions: {
        // Force runes mode for the project, except for libraries. Can be removed in svelte 6.
        runes: ({ filename }) => (filename.includes('/node_modules/') ? undefined : true),
        experimental: {
          async: true,
        },
      },
      adapter: adapter({
        precompress: false,
      }),
      preprocess: vitePreprocess({
        script: true,
      }),
    }),
    basicSsl(),
  ]),
});
