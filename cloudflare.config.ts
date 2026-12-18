import { bindings, defineConfig } from 'cf/config';

export default defineConfig({
  accountId: '2bf87b1693f622b8aa805ac3f87479f2',
  worker: {
    name: 'multi-intelligence-assessment',
    entrypoint: './cloudflare/worker.js',
    compatibilityDate: '2026-12-18',
    env: {
      DB: bindings.d1({ name: 'multi-intelligence-assessment-demo', id: '360eaddd-d990-4492-972f-3f80f06bd239' }),
    },
    assets: {
      notFoundHandling: 'single-page-application',
      runWorkerFirst: ['/api/*'],
    },
  },
});
