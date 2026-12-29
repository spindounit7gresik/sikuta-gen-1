import { defineEventHandler, readBody, createError } from 'h3'

/**
 * Ported from `spindo-stock-opname-laravel/app/Http/Controllers/PipeCounterController.php`
 * Uses Gemini Vision API (if GEMINI_API_KEY is configured in Cloudflare Pages env)
 * to count loose pipe ends from a captured/uploaded photo.
 */
export default defineEventHandler(async (event) => {
  const body = await readBody<{ image?: string }>(event)
  const imageData = String(body?.image || '').trim()
  if (!imageData) {
    throw createError({ statusCode: 400, statusMessage: 'Foto pipa wajib dilampirkan.' })
  }

  const cfEnv = (event.context as { cloudflare?: { env?: Record<string, string> } })?.cloudflare?.env
  const apiKey = (cfEnv?.GEMINI_API_KEY || process.env.GEMINI_API_KEY || '').trim()
  if (!apiKey) {
    return {
      ok: false,
      error: 'GEMINI_API_KEY belum dipasang di Cloudflare Pages. Silakan masukkan jumlah pipa lepas secara manual.'
    }
  }

  const mimeMatch = imageData.match(/^data:(image\/\w+);base64,/)
  const mimeType = mimeMatch?.[1] || 'image/jpeg'
  const base64 = imageData.replace(/^data:image\/\w+;base64,/, '')

  const prompt = [
    'Kamu adalah penghitung pipa baja profesional di gudang pabrik.',
    'Hitung dengan teliti jumlah UJUNG pipa (penampang lingkaran) yang terlihat di foto ini.',
    'Jawab HANYA dalam format JSON: {"count": <angka>, "confidence": "high|medium|low", "notes": "<catatan singkat>"}'
  ].join('\n')

  const payload = {
    contents: [
      {
        parts: [
          { text: prompt },
          { inline_data: { mime_type: mimeType, data: base64 } }
        ]
      }
    ],
    generationConfig: {
      temperature: 0.1,
      response_mime_type: 'application/json'
    }
  }

  try {
    const model = 'gemini-2.0-flash'
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`
    const resp = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
    const json: any = await resp.json()
    if (!resp.ok) {
      return { ok: false, error: json?.error?.message || `Gemini API HTTP ${resp.status}` }
    }
    const text = json?.candidates?.[0]?.content?.parts?.[0]?.text || '{}'
    const parsed = JSON.parse(text)
    return {
      ok: true,
      count: Number(parsed?.count || 0),
      confidence: String(parsed?.confidence || 'medium'),
      notes: String(parsed?.notes || '')
    }
  } catch (err: any) {
    return { ok: false, error: err?.message || 'Gagal menghitung pipa dari foto.' }
  }
})
