/**
 * Offline deterministic frame-capture pipeline for RRGI TECHEXPO Ceremony Engine.
 * Captures frames 0..(duration*fps - 1) without a duplicate endpoint frame
 * and prints the exact silent H.264 FFmpeg encoding commands for 4K / 1080p backup MP4s.
 *
 * Usage (with dev/preview server running on http://127.0.0.1:4173):
 *   node scripts/capture-ceremony.mjs --route=/ceremony/awards --width=1920 --height=1080 --fps=30 --duration=60
 *   (For 4K master: --width=3840 --height=2160 --fps=60 --duration=60)
 */
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';

const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const [k, v] = a.replace(/^--/, '').split('=');
    return [k, v ?? 'true'];
  }),
);

const baseUrl = args.url ?? 'http://127.0.0.1:4173';
const route = args.route ?? '/ceremony/awards';
const width = Number(args.width ?? 1920);
const height = Number(args.height ?? 1080);
const fps = Number(args.fps ?? 30);
const duration = Number(args.duration ?? 60);
const totalFrames = Math.round(fps * duration);
const outDir = path.resolve(args.out ?? `./exports/ceremony-${route.split('/').pop()}-${width}x${height}`);
const edgePath = args.browser ?? 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

fs.mkdirSync(outDir, { recursive: true });
const port = 9311;

const browser = spawn(
  edgePath,
  [
    '--headless=new',
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${path.join(outDir, '.profile')}`,
    `--window-size=${width},${height}`,
    '--disable-gpu-sandbox',
    '--enable-webgl',
    '--ignore-gpu-blocklist',
    '--no-first-run',
    'about:blank',
  ],
  { stdio: 'ignore' },
);

async function waitForPage() {
  for (let i = 0; i < 40; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
      const page = list.find((t) => t.type === 'page');
      if (page) return page;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error('Could not connect to browser CDP endpoint.');
}

let ws;
try {
  const target = await waitForPage();
  ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((res, rej) => {
    ws.onopen = res;
    ws.onerror = rej;
  });
  let seq = 0;
  const pending = new Map();
  ws.onmessage = (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) {
      const p = pending.get(m.id);
      pending.delete(m.id);
      m.error ? p.reject(m.error) : p.resolve(m.result);
    }
  };
  const send = (method, params = {}) =>
    new Promise((res, rej) => {
      const id = ++seq;
      pending.set(id, { resolve: res, reject: rej });
      ws.send(JSON.stringify({ id, method, params }));
    });

  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', {
    width,
    height,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await send('Page.navigate', { url: `${baseUrl}${route}` });
  await new Promise((r) => setTimeout(r, 3500));

  for (let f = 0; f < totalFrames; f++) {
    const shot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(
      path.join(outDir, `frame_${String(f).padStart(5, '0')}.png`),
      Buffer.from(shot.data, 'base64'),
    );
    await new Promise((r) => setTimeout(r, Math.max(0, 1000 / fps)));
    if ((f + 1) % 60 === 0 || f === totalFrames - 1) {
      console.log(`Captured ${f + 1} / ${totalFrames} frames`);
    }
  }

  const outMp4 = path.join(outDir, `ceremony_${width}x${height}_${fps}fps.mp4`);
  console.log('\nFrames saved to:', outDir);
  console.log('Encode silent H.264 MP4 with:');
  console.log(
    `ffmpeg -y -framerate ${fps} -i "${path.join(outDir, 'frame_%05d.png')}" -c:v libx264 -pix_fmt yuv420p -crf 17 -preset slow -an -movflags +faststart "${outMp4}"`,
  );
  process.exit(0);
} finally {
  try { ws?.close(); } catch { /* ignore */ }
  try { browser.kill(); } catch { /* ignore */ }
}
