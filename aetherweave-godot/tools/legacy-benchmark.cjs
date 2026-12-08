// Reads the legacy checkout and adds telemetry only to the served response.
const crypto = require('node:crypto');
const fs = require('node:fs/promises');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const puppeteer = process.env.LEGACY_PUPPETEER_PATH && require(process.env.LEGACY_PUPPETEER_PATH);
const chromium = puppeteer || require(process.env.PLAYWRIGHT_PATH || 'playwright').chromium;

const legacy = path.resolve(__dirname, '../../aetherweave-3js');
const evidence = path.resolve(__dirname, '..', process.env.WEAVER_EVIDENCE_DIR || 'docs/evidence/legacy');
const chrome = process.env.CHROME_PATH ||
  path.join(process.env.ProgramFiles || 'C:/Program Files', 'Google/Chrome/Application/chrome.exe');
const rendererModule = 'village/manga.mjs';
const renderCall = 'renderer.render(scene,follow.camera);';
const viewport = { width: 1280, height: 720 };
const delay = milliseconds => new Promise(resolve => setTimeout(resolve, milliseconds));
const mime = {
  '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript',
  '.mjs': 'text/javascript', '.png': 'image/png', '.webp': 'image/webp',
  '.jpg': 'image/jpeg', '.ogg': 'audio/ogg',
};

const telemetry = `
  window.stillwaterEvidence ??= { frames: [], castCount: 0 };
  const evidence = window.stillwaterEvidence;
  if (!evidence.adapter) {
    const gl = renderer.getContext();
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    evidence.adapter = info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
    evidence.antialias = gl.getContextAttributes().antialias;
  }
  if (evidence.lastCast !== lastCast && lastCast >= 0) {
    evidence.lastCast = lastCast;
    evidence.castCount++;
  }
  evidence.frame = {
    buffer: [canvas.width, canvas.height], viewport: [innerWidth, innerHeight],
    vegetation: Number(vegetation.value), reducedMotion: reduced.matches,
    calls: renderer.info.render.calls, triangles: renderer.info.render.triangles,
    player: avatar.position.toArray(), camera: follow.camera.position.toArray(),
    heading: follow.heading, time: field.time, pending: Boolean(pending),
    shots: field.shots.length, impacts: field.impacts.length,
    captured: document.pointerLockElement === canvas
  };
  if (evidence.collect) evidence.frames.push(now);
`;

function elapsedStats(frames) {
  if (frames.length < 2) throw new Error('Need at least two rendered frames');
  const intervals = frames.slice(1).map((stamp, i) => stamp - frames[i]);
  const mean = intervals.reduce((sum, ms) => sum + ms, 0) / intervals.length;
  intervals.sort((a, b) => a - b);
  const round = value => Math.round(value * 100) / 100;
  const percentile = q => round(intervals[Math.ceil(q * intervals.length) - 1]);
  return {
    sampleCount: intervals.length, elapsedMs: round(frames.at(-1) - frames[0]),
    fps: round(1000 / mean), p50Ms: percentile(0.50), p95Ms: percentile(0.95),
    p99Ms: percentile(0.99), worstMs: round(intervals.at(-1)),
  };
}

async function gpuInfo(browser) {
  if (!puppeteer) {
    const session = await browser.newBrowserCDPSession();
    return (await session.send('SystemInfo.getInfo')).gpu;
  }
  // The installed Puppeteer release predates Chrome's browser target discovery.
  const socket = new WebSocket(browser.wsEndpoint());
  try {
    return await new Promise((resolve, reject) => {
      const timeout = setTimeout(() => reject(new Error('No browser GPU report from Chrome')), 10000);
      socket.addEventListener('open', () => socket.send(JSON.stringify({ id: 1, method: 'SystemInfo.getInfo' })), { once: true });
      socket.addEventListener('message', event => {
        const message = JSON.parse(event.data);
        if (message.id !== 1) return;
        clearTimeout(timeout);
        if (message.error) reject(new Error(message.error.message));
        else resolve(message.result.gpu);
      });
      socket.addEventListener('error', () => {
        clearTimeout(timeout);
        reject(new Error('Chrome GPU reporting connection failed'));
      }, { once: true });
    });
  } finally {
    socket.close();
  }
}

async function run() {
  await fs.mkdir(evidence, { recursive: true });
  const moduleSource = await fs.readFile(path.join(legacy, rendererModule), 'utf8');
  if (moduleSource.split(renderCall).length !== 2) {
    throw new Error('The expected Stillwater render call must occur once');
  }
  const measuredFiles = [
    'manga.html', 'village/manga.css', rendererModule, 'village/manga-world.mjs',
    'village/road-camera.mjs', 'village/character-rig.mjs', 'village/effects.mjs',
    'village/stillwater-plants.mjs', 'village/stillwater-masonry.mjs',
    'node_modules/three/build/three.module.js',
  ];
  const hashes = Object.fromEntries(await Promise.all(measuredFiles.map(async file => [
    file, crypto.createHash('sha256').update(await fs.readFile(path.join(legacy, file))).digest('hex'),
  ])));
  const server = http.createServer(async (request, response) => {
    const url = new URL(request.url, 'http://127.0.0.1');
    const file = path.resolve(legacy, '.' + decodeURIComponent(url.pathname));
    const contentType = mime[path.extname(file)];
    if (!file.startsWith(legacy + path.sep) || !contentType) {
      response.writeHead(404).end();
      return;
    }
    try {
      const body = file === path.join(legacy, rendererModule) && url.search !== '?original'
        ? moduleSource.replace(renderCall, renderCall + telemetry)
        : await fs.readFile(file);
      response.writeHead(200, { 'Content-Type': contentType, 'Cache-Control': 'no-store' }).end(body);
    } catch {
      response.writeHead(404).end();
    }
  });
  await new Promise((resolve, reject) => server.listen(0, '127.0.0.1', resolve).once('error', reject));
  let browser;
  try {
    browser = await chromium.launch({
      executablePath: chrome,
      headless: process.env.LEGACY_HEADED !== '1',
      args: ['--enable-unsafe-swiftshader'],
    });
    const gpu = await gpuInfo(browser);
    const page = puppeteer
      ? await browser.newPage()
      : await browser.newPage({ viewport, deviceScaleFactor: 1, reducedMotion: 'no-preference' });
    if (puppeteer) {
      await page.setViewport({ ...viewport, deviceScaleFactor: 1 });
      await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'no-preference' }]);
    }
    const waitFor = (predicate, value, timeout = 30000) => puppeteer
      ? page.waitForFunction(predicate, { timeout }, value)
      : page.waitForFunction(predicate, value, { timeout });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => {
      if (message.type() === 'error' && !message.text().includes('404')) errors.push(message.text());
    });
    const base = `http://127.0.0.1:${server.address().port}`;
    const started = performance.now();
    await page.goto(base + '/manga.html');
    await waitFor(() => Boolean(window.stillwaterEvidence?.frame), null, 90_000);
    const firstFrameMs = Math.round(performance.now() - started);
    await page.evaluate(async width => {
      const resolution = document.getElementById('resolution');
      resolution.add(new Option(String(width), String(width)));
      resolution.value = String(width);
      resolution.dispatchEvent(new Event('change'));
    }, viewport.height);
    await waitFor(expected => {
      const [width, height] = window.stillwaterEvidence.frame.buffer;
      return width === expected.width && height === expected.height;
    }, viewport);
    await delay(1500);
    const beforeCapture = await page.evaluate(() => window.stillwaterEvidence.castCount);
    await page.mouse.click(640, 360);
    await waitFor(() => window.stillwaterEvidence.frame.captured);
    const captureOnly = await page.evaluate(count => window.stillwaterEvidence.castCount === count &&
      !window.stillwaterEvidence.frame.pending, beforeCapture);

    const beginSamples = () => page.evaluate(() => {
      window.stillwaterEvidence.frames = [];
      window.stillwaterEvidence.collect = true;
    });
    const endSamples = async () => {
      const { frames, frame } = await page.evaluate(() => {
        window.stillwaterEvidence.collect = false;
        return window.stillwaterEvidence;
      });
      return { ...elapsedStats(frames), finalFrame: frame, intervalsMs: frames.slice(1).map((stamp, i) => stamp - frames[i]) };
    };
    await beginSamples();
    await delay(6000);
    const idle = await endSamples();
    await page.screenshot({ path: path.join(evidence, 'spawn.png'), animations: 'disabled' });

    // Enemy-free path. Aim movement is via relative mouse counts while captured.
    await beginSamples();
    await delay(400);
    await page.keyboard.down('KeyW');
    await delay(550);
    const mouse = puppeteer ? await page.target().createCDPSession() : await page.context().newCDPSession(page);
    await mouse.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 870, y: 372 });
    await delay(300);
    await page.keyboard.up('KeyW');
    await page.keyboard.press('Digit2');
    await page.keyboard.press('Enter');
    await waitFor(() => window.stillwaterEvidence.castCount >= 1);
    const water = await page.evaluate(() => window.stillwaterEvidence.frame);
    await page.keyboard.down('KeyA');
    await delay(420);
    await page.keyboard.up('KeyA');
    await mouse.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 680, y: 360 });
    await page.keyboard.press('Digit1');
    await page.keyboard.press('Enter');
    await waitFor(() => window.stillwaterEvidence.castCount >= 2);
    const fire = await page.evaluate(() => window.stillwaterEvidence.frame);
    await delay(2600);
    const moving = await endSamples();
    await page.screenshot({ path: path.join(evidence, 'route-end.png'), animations: 'disabled' });

    await page.keyboard.press('Digit1');
    await page.keyboard.press('Enter');
    await waitFor(() => window.stillwaterEvidence.frame.pending);
    // Capture after the benchmark, so screenshots cannot alter frame intervals.
    await page.screenshot({ path: path.join(evidence, 'fire-weave.png'), animations: 'disabled' });
    const report = {
      dateUtc: new Date().toISOString(),
      browser: await browser.version(), headed: process.env.LEGACY_HEADED === '1',
      os: `${os.type()} ${os.release()} ${os.arch()}`, cpu: os.cpus()[0]?.model,
      logicalProcessors: os.cpus().length, memoryBytes: os.totalmem(), gpu: gpu.devices,
      webGL: await page.evaluate(() => ({
        adapter: window.stillwaterEvidence.adapter,
        antialias: window.stillwaterEvidence.antialias,
      })),
      renderSource: 'manga.html, legacy dense vegetation, fixed buffer, no latent Aether, no reduced motion',
      firstFrameMs, captureOnly, hashes, idle, moving, water, fire, errors,
    };
    await fs.writeFile(path.join(evidence, 'measurements.json'), JSON.stringify(report, null, 2) + '\n');
    const reportRow = ({ intervalsMs: _, ...row }) => row;
    console.log(JSON.stringify({ ...report, idle: reportRow(idle), moving: reportRow(moving) }, null, 2));
    if (!captureOnly || errors.length > 0) process.exitCode = 1;
  } finally {
    await browser?.close();
    server.close();
  }
}

run().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
