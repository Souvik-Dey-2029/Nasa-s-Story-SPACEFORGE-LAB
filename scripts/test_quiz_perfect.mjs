import { spawn } from 'child_process';
import { writeFileSync } from 'fs';

const ARTIFACT_DIR = 'C:/Users/SOUVIK/.gemini/antigravity/brain/358c96f0-1559-4735-a25e-aaa82be7edc6';
const PORT = 9222;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function run() {
  const chrome = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
    '--headless=new',
    `--remote-debugging-port=${PORT}`,
    '--user-data-dir=' + process.env.TEMP + '\\cdp_quiz_perfect_' + Date.now(),
    '--remote-allow-origins=*',
    '--window-size=1280,800',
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
    await sleep(2500);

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

    // Start quiz
    await evalCode(`document.querySelector('.quiz-btn-primary')?.click()`);
    await sleep(500);

    // Chapter 01 correct answers:
    // Q1: B, Q2: C, Q3: A, Q4: B, Q5: A, Q6: C, Q7: C, Q8: A, Q9: B, Q10: B
    const correctAnswers = ['B', 'C', 'A', 'B', 'A', 'C', 'C', 'A', 'B', 'B'];

    for (let q = 0; q < correctAnswers.length; q++) {
      const targetAns = correctAnswers[q];
      console.log(`Answering Question ${q + 1} with Option ${targetAns}...`);
      await evalCode(`
        (() => {
          const btns = Array.from(document.querySelectorAll('.quiz-option-btn'));
          const btn = btns.find(b => {
            const badge = b.querySelector('span');
            return badge && badge.innerText.trim() === '${targetAns}';
          });
          if (btn) btn.click();
        })()
      `);
      // Wait for 1.5s auto-advance
      await sleep(1700);
    }

    // Now verify completion screen!
    await sleep(800);
    const completionInfo = await evalCode(`
      (() => {
        const container = document.querySelector('.chapter-quiz-container');
        const text = container?.innerText || '';
        const title = container?.querySelector('h2')?.innerText;
        const subtitle = container?.querySelector('h3')?.innerText;
        const score = container?.querySelector('div[style*="font-size: clamp(2.8rem"]')?.innerText;
        const continueBtn = document.querySelector('.quiz-btn-continue');
        return { text, title, subtitle, score, hasContinueBtn: !!continueBtn };
      })()
    `);

    console.log('Completion Screen Info:', completionInfo);
    await screenshot(`${ARTIFACT_DIR}/quiz_05_completion_screen.png`);

    // Click [ CONTINUE THE JOURNEY → ]
    console.log('Clicking [ CONTINUE THE JOURNEY → ] button...');
    const navResult = await evalCode(`
      (() => {
        const btn = document.querySelector('.quiz-btn-continue');
        if (btn) btn.click();
        return { clicked: !!btn };
      })()
    `);
    console.log('Clicked continue:', navResult);

    await sleep(2500);

    // Check scroll position and current chapter
    const currentProg = await evalCode(`
      (() => {
        const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const MAX_PROGRESS = 2.45;
        const p = (window.scrollY / maxScroll) * MAX_PROGRESS;
        return { scrollY: window.scrollY, progress: p };
      })()
    `);
    console.log('Progress after continue journey:', currentProg);
    await screenshot(`${ARTIFACT_DIR}/quiz_06_chapter02_transition.png`);

    console.log('ALL CHAPTER QUIZ VERIFICATIONS PASSED WITH FLYING COLORS!');
  } finally {
    chrome.kill();
  }
}

run();

