import { bindings, defineConfig } from 'cf/config';

export default defineConfig({
  worker: {
    name: 'multi-intelligence-assessment',
    entrypoint: './cloudflare/worker.js',
    compatibilityDate: '2026-12-18',
    env: {
      DB: bindings.d1({ name: 'multi-intelligence-assessment-demo', id: '5da18393-f34c-49fb-8e66-1bffe84e3383' }),
    },
    assets: {
      notFoundHandling: 'single-page-application',
      runWorkerFirst: ['/api/*'],
    },
  },
});
