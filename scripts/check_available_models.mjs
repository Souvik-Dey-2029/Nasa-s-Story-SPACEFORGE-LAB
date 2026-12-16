const apiKey = process.env.GEMINI_API_KEY;

async function listModels() {
  const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;
  const res = await fetch(url);
  const data = await res.json();
  if (data.models) {
    console.log('Available models:');
    const audioModels = data.models.filter(m => 
      m.supportedGenerationMethods && m.supportedGenerationMethods.includes('generateContent')
    );
    for (const m of audioModels) {
      console.log(`- ${m.name} (${m.displayName})`);
    }
  } else {
    console.log('Error listing models:', data);
  }
}

listModels().catch(console.error);
