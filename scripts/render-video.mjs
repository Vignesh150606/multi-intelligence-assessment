// Run from the project root with Node, Chrome and FFmpeg installed.
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { Buffer } from 'node:buffer';
import { readFileSync, renameSync, mkdirSync } from 'node:fs';

export async function renderVideo(name, duration, scene, config) {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage();
    await page.route('http://renderer.local/**', route => {
      const path = new URL(route.request().url()).pathname;
      if (path === '/') return route.fulfill({contentType:'text/html',body:'<canvas width="1280" height="720"></canvas>'});
      if (path === '/font') return route.fulfill({contentType:'font/woff2',body:readFileSync('node_modules/@fontsource-variable/outfit/files/outfit-latin-wght-normal.woff2')});
      return route.fulfill({path:'node_modules/three/build/' + path.split('/').pop()});
    });
    await page.goto('http://renderer.local/');
    await page.evaluate(scene, config);
    mkdirSync('node_modules/.cache/spatial', {recursive:true});
    const output = 'node_modules/.cache/spatial/' + name + '.mp4';
    const encoder=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate','24','-c:v','mjpeg','-i','pipe:0','-c:v','libx264','-pix_fmt','yuv420p','-crf','16','-movflags','+faststart',output],{stdio:['pipe','ignore','inherit']});
    const finished=once(encoder,'close');
    for(let frame=0;frame<duration*24;frame++) {
      const bytes=Buffer.from(await page.evaluate(t=>window.draw(t),frame/24),'base64');
      if(!encoder.stdin.write(bytes)) await once(encoder.stdin,'drain');
    }
    encoder.stdin.end();
    if((await finished)[0]!==0) throw Error('Video encoding failed');
    renameSync(output, 'public/' + name + '.mp4');
  } finally { await browser.close(); }
}
