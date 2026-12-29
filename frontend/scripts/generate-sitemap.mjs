import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const envText = await import('node:fs/promises').then(m=>m.readFile(resolve('.env'),'utf8').catch(()=>''));
const envSite = envText.match(/^PUBLIC_SITE_URL=(.*)$/m)?.[1]?.trim().replace(/^['"]|['"]$/g,'') || '';
const base = (process.env.PUBLIC_SITE_URL || envSite).replace(/\/$/, '');
if (!base) {
  console.warn('PUBLIC_SITE_URL is unset; sitemap.xml was not generated. Set the live site origin before deployment.');
  process.exit(0);
}
const routes = ['/', '/menu', '/gallery', '/book', '/visit', '/privacy'];
const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${routes.map(path=>`  <url><loc>${base}${path}</loc></url>`).join('\n')}\n</urlset>\n`;
await writeFile(resolve('public/sitemap.xml'), xml, 'utf8');
await writeFile(resolve('public/robots.txt'), `User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: ${base}/sitemap.xml\n`, 'utf8');
console.log('Generated public/sitemap.xml');
