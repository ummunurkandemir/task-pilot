const GROQ_API = 'https://api.groq.com/openai/v1/chat/completions';

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === 'ANALYZE_TICKET') {
    handleAnalyze(request.data).then(sendResponse).catch(err => sendResponse({ error: err.message }));
    return true;
  }
  if (request.type === 'GENERATE_REPLY') {
    handleGenerateReply(request.data).then(sendResponse).catch(err => sendResponse({ error: err.message }));
    return true;
  }
  if (request.type === 'OPEN_OPTIONS') {
    chrome.runtime.openOptionsPage();
  }
});

async function getSettings() {
  return new Promise(resolve => chrome.storage.sync.get(['apiKey', 'model'], resolve));
}

async function callGroq(apiKey, model, prompt) {
  const res = await fetch(GROQ_API, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model,
      max_tokens: 2048,
      messages: [{ role: 'user', content: prompt }]
    })
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error?.message || `HTTP ${res.status}`);
  }

  const data = await res.json();
  return data.choices[0].message.content;
}

async function handleAnalyze(ticket) {
  const { apiKey, model } = await getSettings();
  if (!apiKey) return { error: 'API key ayarlanmamış. Extension Options sayfasını aç.' };

  const selectedModel = model || 'llama-3.3-70b-versatile';
  const commentsBlock = ticket.comments.length
    ? `\n\nYorumlar (son ${ticket.comments.length}):\n${ticket.comments.map((c, i) => `[${i + 1}] ${c}`).join('\n\n')}`
    : '';

  const prompt = `Sen bir destek mühendisisin. Aşağıdaki Jira ticket'ını analiz et.

Ticket: ${ticket.ticketId || 'N/A'}
Başlık: ${ticket.title || 'N/A'}
Açıklama: ${ticket.description || 'N/A'}${commentsBlock}

SADECE aşağıdaki JSON formatında yanıt ver, başka hiçbir şey ekleme:
{
  "summary": "Sorunun ve mevcut durumun 2-3 cümlelik özeti",
  "checkList": ["kontrol edilecek teknik madde 1", "kontrol edilecek teknik madde 2"],
  "missingInfo": ["eksik bilgi 1", "eksik bilgi 2"],
  "questionsForPartner": ["soru 1?", "soru 2?"],
  "timeline": [{"date": "tarih", "event": "ne oldu"}]
}

Spesifik ve aksiyonlu ol.`;

  try {
    const text = await callGroq(apiKey, selectedModel, prompt);
    const match = text.match(/\{[\s\S]*\}/);
    if (!match) throw new Error('API yanıtı parse edilemedi');
    return { success: true, data: JSON.parse(match[0]) };
  } catch (err) {
    return { error: err.message };
  }
}

async function handleGenerateReply(data) {
  const { apiKey, model } = await getSettings();
  if (!apiKey) return { error: 'API key ayarlanmamış.' };

  const selectedModel = model || 'llama-3.3-70b-versatile';
  const tones = {
    professional: 'profesyonel ve resmi',
    technical: 'teknik ve detaylı',
    friendly: 'dostane ve yardımsever',
    escalation: 'eskalasyon için uygun, acil ve net'
  };

  const prompt = `Bir Jira destek ticket'ına ${tones[data.replyType] || 'profesyonel'} tonda yanıt yaz.

Ticket Başlığı: ${data.ticketTitle}
Yanıtlanacak içerik: "${data.context}"

SADECE yanıt metnini yaz. Kısa ve aksiyonlu tut.`;

  try {
    const text = await callGroq(apiKey, selectedModel, prompt);
    return { success: true, text: text.trim() };
  } catch (err) {
    return { error: err.message };
  }
}
