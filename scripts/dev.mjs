// Runs the pages and the presets endpoint on this Mac, reading .env.local.
// Run with: npm run dev
import { createServer } from 'node:http';
import { readdirSync, readFileSync } from 'node:fs';
import { POST } from '../api/graphql.js';

const root = new URL('../', import.meta.url);
const PORT = Number(process.env.PORT ?? 3000);

try {
  process.loadEnvFile(new URL('.env.local', root));
} catch {
  console.log('No .env.local: the pages work, and presets are unavailable.');
}

// Only the pages, as on the live site.
const pages = new Set(readdirSync(root).filter((name) => name.endsWith('.html')));

async function respond(request, response) {
  const { pathname } = new URL(request.url, 'http://localhost');
  if (pathname === '/api/graphql') {
    if (request.method !== 'POST') return response.writeHead(405).end();
    const answer = await POST(new Request(`http://${request.headers.host}${request.url}`, {
      method: 'POST', headers: request.headers, body: request, duplex: 'half',
    }));
    response.writeHead(answer.status, Object.fromEntries(answer.headers));
    return response.end(Buffer.from(await answer.arrayBuffer()));
  }
  const name = pathname === '/' ? 'index.html' : pathname.slice(1);
  if (!pages.has(name)) return response.writeHead(404).end();
  response.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' });
  return response.end(readFileSync(new URL(name, root)));
}

createServer((request, response) => {
  respond(request, response).catch((error) => {
    console.error(error.name);
    if (!response.headersSent) response.writeHead(500);
    response.end();
  });
}).listen(PORT, '127.0.0.1', () => console.log(`http://localhost:${PORT}`));
