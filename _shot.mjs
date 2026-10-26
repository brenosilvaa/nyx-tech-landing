import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const dir = 'D:/Breno/nyx-tech-landing/assets/sources/portfolio';
mkdirSync(dir, { recursive: true });
const sites = [
  { id: 'brutus', url: 'https://brutusbarbeariarp.com.br/' },
  { id: 'brutus-vercel', url: 'https://brutusbarbearia.vercel.app/' },
  { id: 'bemore', url: 'https://bemore-mecanica.vercel.app/' },
  { id: 'gca', url: 'https://gca-detailer.vercel.app/' },
  { id: 'magrao', url: 'https://catalogo-magrao.vercel.app/' },
  { id: 'darkline', url: 'https://darkline-rho.vercel.app/' },
  { id: 'clinica', url: 'https://clinicaribeirao.vercel.app/' },
  { id: 'family', url: 'https://espaco-family-lazer.vercel.app/' },
  { id: 'falacomigo', url: 'https://falacomigo-oratoria.vercel.app/' },
  { id: 'gabriela', url: 'https://gabriela-sousa.vercel.app/' },
  { id: 'logos', url: 'https://logos-assessoria.vercel.app/' },
  { id: 'cris', url: 'https://cris-falquetti.vercel.app/' },
  { id: 'buffet', url: 'https://buffet-imagination.vercel.app/' },
  { id: 'nicolas', url: 'https://nicolas-toller.vercel.app/' },
];

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const results = [];
for (const s of sites) {
  try {
    const resp = await page.goto(s.url, { waitUntil: 'domcontentloaded', timeout: 45000 });
    await page.waitForTimeout(2200);
    await page.screenshot({ path: join(dir, s.id + '.png'), fullPage: false });
    results.push({ id: s.id, ok: true, status: resp?.status(), title: await page.title() });
  } catch (e) {
    results.push({ id: s.id, ok: false, error: String(e.message || e).slice(0, 200) });
  }
}
await browser.close();
console.log(JSON.stringify(results, null, 2));
