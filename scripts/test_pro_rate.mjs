const apiKey = process.env.GEMINI_API_KEY;
const m = 'gemini-2.5-pro-preview-tts';

async function testProRate() {
  console.log('Waiting 10s...');
  await new Promise(r => setTimeout(r, 10000));
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent?key=${apiKey}`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: 'Hello world' }] }],
      generationConfig: {
        responseModalities: ['AUDIO'],
        speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Algieba' } } }
      }
    })
  });
  console.log(`Status: ${res.status}`);
  const data = await res.json();
  if (data.error) {
    console.log('Error:', data.error.message);
    console.log('Violation:', JSON.stringify(data.error.details, null, 2));
  } else if (data.candidates?.[0]?.content?.parts?.[0]?.inlineData) {
    console.log('SUCCESS! Bytes:', data.candidates[0].content.parts[0].inlineData.data.length);
  }
}
testProRate().catch(console.error);
