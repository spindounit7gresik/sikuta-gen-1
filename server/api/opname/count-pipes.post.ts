import { defineEventHandler, readBody, createError } from 'h3'

/**
 * Ported 1:1 from `spindo-stock-opname-laravel/app/Http/Controllers/PipeCounterController.php`
 * Supports both standard Google AI Studio keys (`AIzaSy...`) and Vertex/Cloud keys (`AQ....`),
 * returns `{ ok, count, confidence, notes, boxes }` with automatic model fallback.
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
      error: 'GEMINI_API_KEY belum dipasang di Cloudflare Pages (Settings → Variables & Secrets → tambah GEMINI_API_KEY).'
    }
  }

  const mimeMatch = imageData.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,/)
  const mimeType = mimeMatch?.[1] || 'image/jpeg'
  const base64 = imageData.replace(/^data:image\/[a-zA-Z0-9.+-]+;base64,/, '')

  const prompt = [
    'Kamu adalah seorang penghitung pipa baja profesional di gudang pabrik.',
    'Lihat foto ini dengan saksama. Foto ini menunjukkan tumpukan/susunan pipa baja yang terlepas dari bundel (pipa lepas/loose pipes).',
    'Tugas kamu:',
    '1. Hitung dengan teliti jumlah UJUNG pipa yang terlihat di foto (penampang lingkaran).',
    '2. Perhatikan pipa yang saling tumpuk — hitung semua yang terlihat ujungnya.',
    '3. Jika ada pipa yang sebagian tersembunyi di belakang pipa lain, estimasikan jumlahnya.',
    '',
    'PENTING: Jawab HANYA dalam format JSON berikut, tanpa teks tambahan:',
    '{"count": <angka>, "confidence": "high|medium|low", "notes": "<catatan singkat>", "boxes": [[ymin, xmin, ymax, xmax]]}',
    'Format tiap kotak adalah [ymin, xmin, ymax, xmax] dengan skala 0 hingga 1000. Jumlah kotak HARUS SAMA dengan count.'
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
      maxOutputTokens: 8192,
      response_mime_type: 'application/json'
    }
  }

  const isStandardKey = apiKey.startsWith('AIzaSy')
  const modelsToTry = ['gemini-3.8-flash', 'gemini-3.6-flash', 'gemini-2.5-flash']

  let lastErr = 'Gagal menghubungi AI Gemini.'

  for (const model of modelsToTry) {
    const baseUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`
    const url = isStandardKey ? `${baseUrl}?key=${encodeURIComponent(apiKey)}` : baseUrl
    const headers: Record<string, string> = { 'Content-Type': 'application/json' }
    if (!isStandardKey) {
      headers['x-goog-api-key'] = apiKey
    }

    try {
      const resp = await fetch(url, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload)
      })
      const json: any = await resp.json().catch(() => ({}))

      if (!resp.ok) {
        lastErr = json?.error?.message || `Gemini API HTTP ${resp.status}`
        if (resp.status === 429 || resp.status === 404) {
          continue // try fallback model
        }
        return { ok: false, error: `API Error (HTTP ${resp.status}): ${lastErr}` }
      }

      let text = String(json?.candidates?.[0]?.content?.parts?.[0]?.text || '')
      text = text.replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim()

      try {
        const parsed = JSON.parse(text)
        if (parsed && typeof parsed.count !== 'undefined') {
          const boxes = Array.isArray(parsed.boxes) ? parsed.boxes : []
          return {
            ok: true,
            count: Math.max(0, Math.round(Number(parsed.count || 0))),
            confidence: String(parsed.confidence || 'medium'),
            notes: String(parsed.notes || ''),
            boxes
          }
        }
      } catch {
        const numMatch = text.match(/(\d+)/)
        if (numMatch) {
          return {
            ok: true,
            count: Number(numMatch[1]),
            confidence: 'low',
            notes: text.slice(0, 100),
            boxes: []
          }
        }
      }

      return { ok: false, error: 'AI tidak bisa menghitung pipa dari foto ini. Coba foto lebih dekat & jelas.' }
    } catch (err: any) {
      lastErr = err?.message || 'Koneksi ke server AI gagal.'
    }
  }

  return { ok: false, error: lastErr }
})
