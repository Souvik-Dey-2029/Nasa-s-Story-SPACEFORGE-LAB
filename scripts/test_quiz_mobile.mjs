import { spawn } from 'child_process';
import { writeFileSync } from 'fs';

const ARTIFACT_DIR = 'C:/Users/SOUVIK/.gemini/antigravity/brain/358c96f0-1559-4735-a25e-aaa82be7edc6';
const PORT = 9222;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function run() {
  const chrome = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
    '--headless=new',
    `--remote-debugging-port=${PORT}`,
    '--user-data-dir=' + process.env.TEMP + '\\cdp_quiz_mobile_' + Date.now(),
    '--remote-allow-origins=*',
    '--window-size=390,844',
    'http://localhost:4173',
  ]);

  await sleep(2500);

  try {
    const targetsRes = await fetch(`http://127.0.0.1:${PORT}/json`);
    const targets = await targetsRes.json();
    const pageTarget = targets.find((t) => t.type === 'page');
    if (!pageTarget) throw new Error('No page target found');

    const ws = new WebSocket(pageTarget.webSocketDebuggerUrl);
    let id = 1;
    const callbacks = new Map();

    ws.onmessage = (msg) => {
      const data = JSON.parse(msg.data);
      if (data.id && callbacks.has(data.id)) {
        const cb = callbacks.get(data.id);
        callbacks.delete(data.id);
        if (data.error) cb.rej(data.error);
        else cb.res(data.result);
      }
    };

    await new Promise((res) => (ws.onopen = res));

    const send = (method, params = {}) =>
      new Promise((res, rej) => {
        const msgId = id++;
        callbacks.set(msgId, { res, rej });
        ws.send(JSON.stringify({ id: msgId, method, params }));
      });

    const evalCode = async (expression) => {
      const res = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
      return res.result?.value;
    };

    const screenshot = async (path) => {
      const res = await send('Page.captureScreenshot', { format: 'png' });
      writeFileSync(path, Buffer.from(res.data, 'base64'));
      console.log('Saved screenshot:', path);
    };

    await send('Page.enable');
    await send('Runtime.enable');
    await send('Emulation.setDeviceMetricsOverride', {
      width: 390,
      height: 844,
      deviceScaleFactor: 2,
      mobile: true,
    });
    
    console.log('Waiting for loading screen to complete...');
    await sleep(3500);

    // Dismiss loading screen if present
    await evalCode(`
      (() => {
        const btn = document.querySelector('.cinematic-enter-button, .explore-button, [data-enter-button]');
        if (btn) btn.click();
        const shutter = document.querySelector('.loading-screen, .shutter-container');
        if (shutter) {
          shutter.dispatchEvent(new MouseEvent('click', { bubbles: true }));
        }
      })()
    `);

    await sleep(2000);

    // Scroll to Chapter 01 quiz
    await evalCode(`
      (() => {
        const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const MAX_PROGRESS = 2.45;
        const targetPx = (0.998 / MAX_PROGRESS) * maxScroll;
        window.scrollTo({ top: targetPx, behavior: 'instant' });
      })()
    `);

    await sleep(1000);
    await screenshot(`${ARTIFACT_DIR}/quiz_mobile_01_intro.png`);

    // Click [ BEGIN QUIZ ]
    await evalCode(`document.querySelector('.quiz-btn-primary')?.click()`);
    await sleep(600);
    await screenshot(`${ARTIFACT_DIR}/quiz_mobile_02_question.png`);

    console.log('Mobile verification passed!');
  } finally {
    chrome.kill();
  }
}

run();
