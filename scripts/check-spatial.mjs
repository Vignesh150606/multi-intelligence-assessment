// Run after npm run build:cloudflare. No live account or student records are used.
import { chromium } from 'playwright-core';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { spatialSets } from '../src/components/spatialSets.js';
import { gradeSet, withSpatialScores } from '../backend/spatialScores.js';

const root = '.cloudflare/output/v1/workers/default/assets';
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const saved = new Map();
  // Each set has its own pages, so the three can run side by side.
  await Promise.all(spatialSets.map(async set => {
    const questions = set.blocks.flatMap(block => block.questions);
    assert.equal(questions.length, 15);
    assert.equal(questions.reduce((sum,q) => sum + q.weight, 0), 30);
    for (const width of [375, 1280]) {
      const page = await browser.newPage({ viewport: { width, height: 850 } });
      let responses;
      let score;
      await page.route('http://localhost/**', route => {
        const request = route.request();
        const path = new URL(request.url()).pathname;
        if (path === '/api/spatial') {
          const body = request.postDataJSON();
          assert.equal(body.setId, set.id);
          responses = body.answers;
          score = gradeSet(body);
          saved.set(set.id, { set_id:set.id, score });
          return route.fulfill({json:{score}});
        }
        if (path === '/api/assessments/demo') return route.fulfill({json:withSpatialScores([], [...saved.values()])});
        if (path.startsWith('/api/')) return route.fulfill({json:[]});
        if (path.endsWith('.mp4')) {
          const file = readFileSync(root + path);
          const start = Number(request.headers().range?.match(/\d+/)?.[0] || 0);
          const end = Math.min(file.length, start + 1024 * 1024);
          return route.fulfill({
            status:206, body:file.subarray(start,end),
            headers:{'content-type':'video/mp4','accept-ranges':'bytes',
              'content-range':'bytes '+start+'-'+(end-1)+'/'+file.length}
          });
        }
        return route.fulfill({path:root+(path.includes('.') ? path : '/index.html')});
      });
      await page.addInitScript(() => sessionStorage.setItem('phase1User',JSON.stringify({id:'demo',username:'Demo'})));
      await page.goto('http://localhost/spatial');
      if (set.id === 'pictures') await page.screenshot({path:'dist/sets-'+width+'.jpg',fullPage:true});
      await page.click('[data-set="'+set.id+'"]');
      await page.click('button:has-text("Start assessment")');
      await page.waitForFunction(() => [...document.querySelectorAll('video')].filter(v => v.duration>=20).length===5);
      assert.equal(await page.evaluate(() => document.body.scrollWidth), width);
      for (const video of await page.locator('video').all()) {
        await video.evaluate(async v => {
          v.muted = true;
          v.currentTime = v.duration - 2;
          await v.play();
        });
        await page.waitForFunction(() => [...document.querySelectorAll('video')].filter(v => !v.paused && v.currentTime > v.duration-1.9).length===1);
      }
      if (set.id === 'pictures') await page.locator('.question-card').first().screenshot({path:'dist/puzzle-'+width+'.jpg'});
      for (const q of questions) {
        const card = page.locator('.question-card').filter({hasText:q.text});
        const correct = width===375 || q.weight!==3;
        const choice = q.options[(q.answer + (correct ? 0 : 1)) % 4];
        if (typeof choice === 'string') await card.getByText(choice,{exact:true}).click();
        else await card.getByRole('img',{name:choice.label,exact:true}).click();
      }
      await page.click('button:has-text("Submit assessment")');
      await page.waitForURL('**/results');
      const lost = questions.filter(q => q.weight===3).length*3;
      assert.equal(score, width===375 ? 100 : Math.round((30-lost)*100/30));
      assert.deepEqual(Object.keys(responses).sort(), questions.map(q=>q.id).sort());
      await page.getByRole('heading',{name:'Spatial sets'}).waitFor();
      console.log(set.id, width, 'px: five videos played, 15 answers submitted, score',score);
      await page.close();
    }
  }));
} finally { await browser.close(); }
