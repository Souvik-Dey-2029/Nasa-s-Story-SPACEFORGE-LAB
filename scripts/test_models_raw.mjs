import { getNarrationById } from '../src/narrator/narrationRegistry';

const apiKey = process.env.GEMINI_API_KEY;
const entry = getNarrationById('twins-intro-1');

const payload = {
  contents: [
    {
      role: 'user',
      parts: [
        {
          text: entry.ssmlText || entry.text,
        },
      ],
    },
  ],
  generationConfig: {
    responseModalities: ['AUDIO'],
    speechConfig: {
      voiceConfig: {
        prebuiltVoiceConfig: {
          voiceName: 'Algieba',
        },
      },
    },
  },
};

const models = [
  'gemini-2.5-flash-preview-tts',
  'gemini-3.1-flash-tts-preview',
  'gemini-3.8-flash-tts',
  'gemini-3.8-flash-lite-tts',
  'gemini-2.5-flash'
];

async function testAll() {
  for (const model of models) {
    console.log(`\n--- Testing model: ${model} ---`);
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      console.log(`Status: ${res.status} ${res.statusText}`);
      const text = await res.text();
      console.log(`Body preview: ${text.substring(0, 300)}`);
    } catch (e) {
      console.log(`Fetch error:`, e.message);
    }
  }
}

testAll().catch(console.error);
