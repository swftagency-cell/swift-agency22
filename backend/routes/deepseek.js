const express = require('express');
const router = express.Router();

function getApiKey() {
  return process.env.DEEPSEEK_API_KEY;
}
const BASE_URL = 'https://api.deepseek.com';

function normalizeModel(model) {
  const aliases = {
    'deepseek-chat': 'deepseek-chat',
    'deepseek-reasoner': 'deepseek-reasoner'
  };
  return aliases[model] || 'deepseek-chat';
}

async function callDeepseek(modelId, prompt) {
  const API_KEY = getApiKey();
  if (!API_KEY) {
    return { ok: false, status: 500, error: 'DEEPSEEK_API_KEY is not configured' };
  }

  const url = `${BASE_URL}/chat/completions`;
  const payload = {
    model: modelId,
    messages: [
      { role: 'system', content: 'You are a helpful assistant.' },
      { role: 'user', content: prompt }
    ],
    stream: false
  };

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${API_KEY}`
    },
    body: JSON.stringify(payload)
  });

  const raw = await response.text();

  if (!response.ok) {
    let message = raw || `HTTP ${response.status}`;
    try {
      const parsed = raw ? JSON.parse(raw) : null;
      if (parsed) message = parsed?.error?.message || parsed?.message || message;
    } catch (_) {}

    const retryAfter = response.headers.get('Retry-After');
    return { ok: false, status: response.status, error: message, rate_limited: response.status === 429, retry_after: retryAfter };
  }

  let data = {};
  try { data = raw ? JSON.parse(raw) : {}; } catch (_) { data = {}; }
  const text = data?.choices?.[0]?.message?.content?.trim?.() || '';
  return { ok: true, text };
}

router.post('/generate', async (req, res) => {
  try {
    const { model = 'deepseek-chat', prompt } = req.body || {};

    if (!prompt || typeof prompt !== 'string' || !prompt.trim()) {
      return res.status(400).json({ success: false, error: 'Prompt is required' });
    }

    const modelId = normalizeModel(model);
    const result = await callDeepseek(modelId, prompt);

    if (!result.ok) {
      return res.status(result.status || 500).json({ success: false, error: result.error || 'Unknown error', rate_limited: !!result.rate_limited, retry_after: result.retry_after });
    }

    return res.json({ success: true, model: modelId, text: result.text });
  } catch (error) {
    const message = error?.message || 'Unknown error';
    return res.status(500).json({ success: false, error: message });
  }
});

router.get('/status', (req, res) => {
  const hasKey = !!getApiKey();
  res.json({ configured: hasKey });
});

module.exports = { router, callDeepseek };