/**
 * IMuslim Browser Alpha Preview - Single Executable Application host.
 * CommonJS entry for node:sea. Serves the embedded application assets on
 * localhost only, then opens the user's browser. No telemetry, no network
 * listeners beyond 127.0.0.1, no writes outside temporary storage.
 */
'use strict';

const http = require('node:http');
const sea = require('node:sea');
const { spawn } = require('node:child_process');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2'
};

// Assets are embedded at build time under the dist/ prefix.
const ASSET_NAMES = sea.isSea() && typeof sea.getAssetKeys === 'function' ? sea.getAssetKeys() : [];
const ASSETS = new Map();
for (const name of ASSET_NAMES) {
  const buffer = Buffer.from(sea.getAsset(name));
  // serve "/index.html" for "dist/index.html"
  const route = name.startsWith('dist/') ? name.slice('dist/'.length) : name;
  ASSETS.set('/' + route, buffer);
}

function pickPort() {
  const raw = Number(process.env.IMUSLIM_PORT);
  if (Number.isInteger(raw) && raw >= 1024 && raw <= 65535) return raw;
  return 14210;
}

function openBrowser(url) {
  if (process.env.IMUSLIM_NO_OPEN === '1') return;
  try {
    const cmd = process.platform === 'win32' ? 'cmd' : process.platform === 'darwin' ? 'open' : 'xdg-open';
    const args = process.platform === 'win32' ? ['/c', 'start', '', url] : [url];
    spawn(cmd, args, { stdio: 'ignore', detached: true }).unref();
  } catch {
    // headless systems: the URL is printed below instead
  }
}

const server = http.createServer((req, res) => {
  let path = (req.url || '/').split('?')[0];
  if (path.endsWith('/')) path += 'index.html';
  let body = ASSETS.get(path);
  if (!body && path === '/index.html') body = ASSETS.get('/index.html');
  if (!body) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not found');
    return;
  }
  const ext = path.slice(path.lastIndexOf('.'));
  res.writeHead(200, {
    'Content-Type': MIME[ext] || 'application/octet-stream',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff'
  });
  res.end(body);
});

function listen(port) {
  server.once('error', () => {
    if (port < 14230) listen(port + 1);
    else {
      console.error('IMuslim Browser could not find a free localhost port.');
      process.exit(1);
    }
  });
  server.listen(port, '127.0.0.1', () => {
    const url = `http://127.0.0.1:${port}/`;
    console.log('');
    console.log('  Bismillah Ar-Rahman Ar-Raheem');
    console.log('  IMuslim Browser - Alpha Preview 0.00001');
    console.log(`  Running locally at ${url}`);
    console.log('  Everything stays on this device. Press Ctrl+C to exit.');
    console.log('');
    openBrowser(url);
  });
}

listen(pickPort());
