const apiKey = process.env.GEMINI_API_KEY;

const candidates = [
  'gemini-2.5-flash-preview-tts',
  'gemini-2.5-pro-preview-tts',
  'gemini-3.1-flash-tts-preview',
  'gemini-3.8-flash-tts',
  'gemini-3.8-flash-lite-tts',
  'gemini-2.0-flash-exp',
  'gemini-2.0-flash',
  'gemini-1.5-flash',
  'gemini-1.5-pro',
];

async function check() {
  for (const m of candidates) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent?key=${apiKey}`;
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: 'Testing' }] }],
        generationConfig: {
          responseModalities: ['AUDIO'],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Algieba' } } }
        }
      })
    });
    console.log(`Model: ${m} -> Status: ${res.status}`);
    const data = await res.json();
    if (data.error) {
      console.log(`  Error: ${data.error.message?.split('\n')[0]}`);
      const violation = data.error.details?.find(d => d['@type']?.includes('QuotaFailure'))?.violations?.[0];
      if (violation) {
        console.log(`  Violation: ${violation.quotaId} - model: ${violation.quotaDimensions?.model}`);
      }
    } else if (data.candidates?.[0]?.content?.parts?.[0]?.inlineData) {
      console.log(`  SUCCESS! Returned audio bytes.`);
    }
  }
}

check().catch(console.error);
