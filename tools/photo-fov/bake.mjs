/* Fotografa a rua do Exterior (cena 3D própria) com cada distância focal, para
   o comparador de objetivas (photography/js/photo-fov.js).
     lugar-<mm>.webp  câmara parada a 8 m: só muda o ângulo de visão
     igual-<mm>.webp  câmara aproxima-se ou afasta-se até a pessoa ter o mesmo tamanho
   uso: servidor local na raiz do site (porta 8321) e  node tools/photo-fov/bake.mjs
   precisa de: npm i --no-save puppeteer-core sharp */
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import { createRequire } from 'node:module';
const sharp = createRequire(new URL('../studio/', import.meta.url))('sharp');
const OUT = new URL('../../assets/photo/fov/', import.meta.url);
fs.mkdirSync(OUT, { recursive: true });
const FOCALS = [14, 24, 35, 50, 85, 135, 200, 400], HF = 1.02;      /* HF: altura (m) enquadrada à distância da pessoa */
const SHOTS = FOCALS.flatMap(f => [['lugar', f, 8, 0.06], ['igual', f, HF * f / 24, 0.22]]);
const T = process.env.TOD || 'day';

async function worker(list) {
  const b = await puppeteer.launch({ executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'shell', args: ['--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=d3d11', '--disable-background-timer-throttling', '--disable-renderer-backgrounding'] });
  const p = await b.newPage();
  p.on('pageerror', e => console.log('PE', e.message));
  await p.setViewport({ width: 1500, height: 900, deviceScaleFactor: 1.5 });
  await p.evaluateOnNewDocument(() => localStorage.setItem('ph-studio-mode', 'ext'));
  await p.goto('http://127.0.0.1:8321/photography/#estudio', { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => window.__ext && window.__ext.N && window.__ext.k >= window.__ext.N, { timeout: 45000 });
  await p.addStyleTag({ content: '.ext-stage{position:fixed!important;inset:0!important;z-index:99999!important;height:100vh!important}.ext-stage>*:not(canvas){display:none!important}' });
  for (const [kind, f, dist, drop] of list) {
    const rect = await p.evaluate(async (f, dist, drop, T) => {
      const x = window.__ext;
      x.setTod(T); Object.assign(x.s, { focal: f, dist, aimDrop: drop, az: -5, height: 1.5, orient: 'landscape', mode: 'M', isoAuto: false, shutter: 1 / 50, fnum: 11, iso: 100, focus: 'eye', traffic: false, tripod: true, zebra: false, peak: false });
      if (f < 30 && dist < 2) { x.s.fnum = 16; x.s.shutter = 1 / 25; }
      x.relayout(); x.restart();
      await new Promise(r => setTimeout(r, 400));
      while (x.k < x.N) await new Promise(r => setTimeout(r, 60));
      await new Promise(r => setTimeout(r, 150));
      return { ...x.rect };
    }, f, dist, drop, T);
    const png = await p.screenshot({ clip: { x: rect.x + 1, y: rect.top + 1, width: rect.w - 2, height: rect.h - 2 } });
    const file = new URL(`${kind}-${f}.webp`, OUT);
    fs.writeFileSync(file, await sharp(png).resize(1200, 800, { fit: 'cover' }).webp({ quality: 80 }).toBuffer());
    console.log(kind, f, dist.toFixed(2) + ' m', (fs.statSync(file).size / 1024).toFixed(0) + ' KB');
  }
  await b.close();
}
await Promise.all([0, 1, 2, 3].map(i => worker(SHOTS.filter((_, k) => k % 4 === i))));
