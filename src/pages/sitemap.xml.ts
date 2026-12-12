import type { APIRoute } from 'astro';

const paths = ['', 'trunks-vs-orca/'];

export const GET: APIRoute = ({ site }) => {
  const root = `${site?.origin ?? 'https://soylegendario.github.io'}${import.meta.env.BASE_URL.replace(/\/$/, '')}/`;
  const urls = paths.map((p) => `  <url><loc>${root}${p}</loc></url>`).join('\n');
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml' } });
};
