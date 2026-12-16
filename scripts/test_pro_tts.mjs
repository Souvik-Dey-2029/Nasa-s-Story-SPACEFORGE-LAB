const apiKey = process.env.GEMINI_API_KEY;
const model = 'gemini-2.5-pro-preview-tts';
const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

async function testPro() {
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: 'Hello from NASA' }] }],
      generationConfig: {
        responseModalities: ['AUDIO'],
        speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Algieba' } } }
      }
    })
  });
  console.log('Status:', res.status, res.statusText);
  const text = await res.text();
  console.log(text.substring(0, 300));
}
testPro().catch(console.error);
