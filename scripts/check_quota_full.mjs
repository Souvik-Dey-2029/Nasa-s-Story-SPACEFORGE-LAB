const apiKey = process.env.GEMINI_API_KEY;
const model = 'gemini-2.5-flash-preview-tts';
const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

async function testFull() {
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: 'Hello' }] }],
      generationConfig: {
        responseModalities: ['AUDIO'],
        speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Algieba' } } }
      }
    })
  });
  console.log('Status:', res.status);
  const text = await res.text();
  console.log(text);
}
testFull().catch(console.error);
