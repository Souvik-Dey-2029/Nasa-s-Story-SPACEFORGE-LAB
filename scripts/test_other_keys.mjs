const keys = [
  'AQ.Ab8RN6IZpVr05-7dEdWCySHw72aTXG77n9DnqNczH40To6HvMg',
  'AIzaSyBwh55qygfs0NQQ_ita81NDZHts-MnVAm0'
];

async function testKeys() {
  for (const k of keys) {
    console.log(`\nTesting key: ${k.substring(0, 10)}...`);
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=${k}`;
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: 'Testing key' }] }],
          generationConfig: {
            responseModalities: ['AUDIO'],
            speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Algieba' } } }
          }
        })
      });
      console.log(`Status: ${res.status} ${res.statusText}`);
      const data = await res.json();
      if (data.candidates?.[0]?.content?.parts?.[0]?.inlineData) {
        console.log('SUCCESS! Key has active quota!');
      } else {
        console.log('Error:', data.error?.message?.split('\n')[0]);
      }
    } catch (e) {
      console.log('Fetch error:', e.message);
    }
  }
}

testKeys().catch(console.error);
