import { getNarrationById } from '../src/narrator/narrationRegistry';

const key = 'AIzaSyBwh55qygfs0NQQ_ita81NDZHts-MnVAm0';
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

async function testTwins() {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=${key}`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  console.log(`Status: ${res.status}`);
  const data = await res.json();
  const part = data.candidates?.[0]?.content?.parts?.[0]?.inlineData;
  if (part) {
    console.log(`Successfully generated twins-intro-1! Bytes: ${part.data.length}, mime: ${part.mimeType}`);
  } else {
    console.log('Error:', data);
  }
}

testTwins().catch(console.error);
