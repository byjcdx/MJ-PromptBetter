import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { studioApi } from './server/studioApi';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'ZHIPU_');
  return {
    base: './',
    plugins: [react(), studioApi(env.ZHIPU_API_KEY?.trim() || '')],
  };
});
