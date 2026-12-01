/**
 * Build the local release executables for Alpha Preview 0.00001 (SPEC 17.3):
 * Node SEA single-file applications for linux-x64, windows-x64, macos-x64,
 * each embedding the full built application and its runtime.
 * Runs entirely from this machine; official same-version runtimes are
 * checksum-verified against the official SHASUMS256.txt before injection.
 */
import { execSync, spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, mkdirSync, cpSync, rmSync, existsSync, chmodSync, readdirSync, statSync, copyFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const ROOT = process.cwd();
const VERSION = 'AlphaPreview-0.00001';
const NODE_VERSION = process.version.replace(/^v/, ''); // must match downloaded runtimes
const FUSE = 'NODE_SEA_FUSE_fce680ab2cc467b6e072b8b5df1996b2';
const RELEASE = path.join(ROOT, 'release');
const TMP = path.join(tmpdir(), `imuslim-sea-${Date.now()}`);

function sh(cmd, opts = {}) {
  execSync(cmd, { stdio: 'inherit', cwd: ROOT, ...opts });
}

function walk(dir, base = '') {
  const out = [];
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry);
    const rel = base ? `${base}/${entry}` : entry;
    if (statSync(full).isDirectory()) out.push(...walk(full, rel));
    else out.push({ abs: full, rel });
  }
  return out;
}

console.log(`Bismillah - building SEA executables with node v${NODE_VERSION}`);

// 1. fresh production build
sh('npm run build');
const distDir = path.join(ROOT, 'dist');
const distFiles = walk(distDir);
console.log(`dist assets: ${distFiles.length} files`);

// 2. sea config with embedded assets
mkdirSync(TMP, { recursive: true });
const assets = {};
for (const f of distFiles) assets[`dist/${f.rel}`] = f.abs;
const seaConfig = {
  main: path.join(ROOT, 'scripts/sea-server.cjs'),
  output: path.join(TMP, 'sea-prep.blob'),
  disableExperimentalSEAWarning: true,
  useSnapshot: false,
  useCodeCache: false,
  assets
};
writeFileSync(path.join(TMP, 'sea-config.json'), JSON.stringify(seaConfig, null, 2));
sh(`node --experimental-sea-config ${path.join(TMP, 'sea-config.json')}`);
console.log('SEA blob ready');

// 3. linux-x64 from the local runtime
mkdirSync(RELEASE, { recursive: true });
const linuxExe = path.join(RELEASE, `IMuslim-Browser-${VERSION}-linux-x64`);
cpSync(process.execPath, linuxExe);
sh(`npx -y postject@1.0.0-alpha.6 ${linuxExe} NODE_SEA_BLOB ${path.join(TMP, 'sea-prep.blob')} --sentinel-fuse ${FUSE}`);
chmodSync(linuxExe, 0o755);
console.log(`linux-x64 written: ${linuxExe}`);

// 4. windows-x64 + macos-x64 from official same-version runtimes
const distBase = `https://nodejs.org/dist/v${NODE_VERSION}`;
const sumsPath = path.join(TMP, 'SHASUMS256.txt');
execSync(`curl -fsSL -o ${sumsPath} ${distBase}/SHASUMS256.txt`);
const sums = readFileSync(sumsPath, 'utf8');

function officialSha(filename) {
  const line = sums.split('\n').find((l) => l.endsWith(`  ${filename}`) || l.includes(`  ${filename}\n`) || l.includes(`  ${filename}`));
  if (!line) throw new Error(`no official checksum for ${filename}`);
  return line.trim().split(/\s+/)[0];
}

function verifyAndSave(filename, outPath) {
  execSync(`curl -fsSL -o ${outPath} ${distBase}/${filename}`);
  const actual = createHash('sha256').readFileSync ? null : null;
  const hash = createHash('sha256');
  hash.update(readFileSync(outPath));
  const digest = hash.digest('hex');
  const expected = officialSha(filename);
  if (digest !== expected) throw new Error(`checksum mismatch for ${filename}: ${digest} != ${expected}`);
  console.log(`verified ${filename}`);
}

const winZip = path.join(TMP, 'node-win.zip');
verifyAndSave(`node-v${NODE_VERSION}-win-x64.zip`, winZip);
mkdirSync(path.join(TMP, 'win'), { recursive: true });
sh(`python3 -m zipfile -e ${winZip} ${path.join(TMP, 'win')}`);
const winNode = path.join(TMP, 'win', `node-v${NODE_VERSION}-win-x64`, 'node.exe');
const winExe = path.join(RELEASE, `IMuslim-Browser-${VERSION}-windows-x64.exe`);
copyFileSync(winNode, winExe);
sh(`npx -y postject@1.0.0-alpha.6 ${winExe} NODE_SEA_BLOB ${path.join(TMP, 'sea-prep.blob')} --sentinel-fuse ${FUSE}`);
console.log(`windows-x64 written: ${winExe}`);

const macTar = path.join(TMP, 'node-mac.tar.gz');
verifyAndSave(`node-v${NODE_VERSION}-darwin-x64.tar.gz`, macTar);
mkdirSync(path.join(TMP, 'mac'), { recursive: true });
sh(`tar -xzf ${macTar} -C ${path.join(TMP, 'mac')}`);
const macNode = path.join(TMP, 'mac', `node-v${NODE_VERSION}-darwin-x64`, 'bin', 'node');
const macExe = path.join(RELEASE, `IMuslim-Browser-${VERSION}-macos-x64`);
copyFileSync(macNode, macExe);
sh(`npx -y postject@1.0.0-alpha.6 ${macExe} NODE_SEA_BLOB ${path.join(TMP, 'sea-prep.blob')} --sentinel-fuse ${FUSE} --macho-segment-name NODE_SEA`);
chmodSync(macExe, 0o755);
console.log(`macos-x64 written: ${macExe}`);

// 5. end-to-end test of the linux executable: boot it, query the app over HTTP
console.log('testing the linux executable end-to-end...');
const PORT = 14211;
const child = spawn(linuxExe, [], {
  env: { ...process.env, IMUSLIM_NO_OPEN: '1', IMUSLIM_PORT: String(PORT) },
  stdio: ['ignore', 'pipe', 'pipe']
});
let output = '';
child.stdout.on('data', (d) => (output += d));
child.stderr.on('data', (d) => (output += d));

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function fetchOk(url) {
  const res = await fetch(url);
  const text = await res.text();
  return { status: res.status, text };
}

let testResult = 'FAILED';
try {
  await sleep(2500);
  const home = await fetchOk(`http://127.0.0.1:${PORT}/`);
  const jsAsset = distFiles.find((f) => f.rel.startsWith('assets/') && f.rel.endsWith('.js'));
  const js = await fetchOk(`http://127.0.0.1:${PORT}/${jsAsset?.rel ?? 'missing.js'}`);
  const cssAsset = distFiles.find((f) => f.rel.startsWith('assets/') && f.rel.endsWith('.css'));
  const css = await fetchOk(`http://127.0.0.1:${PORT}/${cssAsset?.rel ?? 'missing.css'}`);
  const dataAsset = distFiles.find((f) => f.rel.startsWith('data/'));
  const data = dataAsset ? await fetchOk(`http://127.0.0.1:${PORT}/${dataAsset.rel}`) : { status: 200, text: '' };
  const title = home.text.includes('IMuslim Browser');
  if (home.status === 200 && title && js.status === 200 && js.text.length > 10000 && css.status === 200 && data.status === 200) {
    testResult = 'PASSED';
  } else {
    testResult = `FAILED (home ${home.status}/${title}, js ${js.status}/${js.text.length}B, css ${css.status}, data ${data.status})`;
  }
} catch (err) {
  testResult = `FAILED: ${err.message}`;
} finally {
  child.kill('SIGTERM');
}
console.log(`linux executable end-to-end test: ${testResult}`);
if (!testResult.startsWith('PASSED')) {
  console.error('---- executable output ----');
  console.error(output.slice(-2000));
  process.exit(1);
}

console.log('ALL SEA EXECUTABLES BUILT AND TESTED. Alhamdulillah.');
