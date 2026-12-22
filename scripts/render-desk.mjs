// Generate the static fallback and small subject illustrations from the same geometry.
import { chromium } from 'playwright-core';
import { writeFileSync } from 'node:fs';
import { Buffer } from 'node:buffer';

const browser = await chromium.launch({ channel:'chrome', args:['--enable-unsafe-swiftshader'] });
try {
  const page=await browser.newPage();
  await page.route('http://desk.local/**',route=>{
    const path=new URL(route.request().url()).pathname;
    if (path==='/') return route.fulfill({contentType:'text/html',body:
      '<script type="importmap">{"imports":{"three":"/build/three.module.js","three/addons/":"/examples/jsm/"}}</script>'});
    return route.fulfill({path:path==='/deskScene.js'?'src/components/deskScene.js':'node_modules/three'+path});
  });
  await page.goto('http://desk.local/');
  for(const subject of ['Spatial','Linguistic','Musical',null]){
    const url=await page.evaluate(async subject=>{
      const { createDesk }=await import('/deskScene.js');
      const canvas=document.createElement('canvas');
      const desk=createDesk(canvas,subject);
      desk.draw(subject?384:1472);
      const img=canvas.toDataURL('image/webp',.96);
      desk.dispose();
      return img;
    },subject);
    writeFileSync('public/'+(subject?.toLowerCase() || 'desk')+'.webp',Buffer.from(url.split(',')[1],'base64'));
  }
}finally{await browser.close();}
