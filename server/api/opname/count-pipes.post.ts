import { defineEventHandler, readBody, createError } from 'h3'

/**
 * Fast AI Pipe Counter (~2-5 seconds) using Gemini Vision API.
 * Uses `thinkingConfig: { thinkingBudget: 0 }` and compact center coordinates `[y, x]`
 * so it NEVER hits Cloudflare HTTP 524 timeouts!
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
    'Hitung jumlah UJUNG pipa baja (lingkaran/penampang pipa) yang terlihat di foto ini.',
    'Jawab HANYA JSON singkat tanpa markdown:',
    '{"count": <angka>, "notes": "<maks 8 kata>", "points": [[y, x], ...]}',
    'points adalah titik tengah [y, x] (skala 0-1000) setiap ujung pipa. Jumlah points = count.'
  ].join('\n')

  const isStandardKey = apiKey.startsWith('AIzaSy')
  const modelsToTry = [
    { name: 'gemini-3.8-flash', useThinkingBudgetZero: true },
    { name: 'gemini-2.5-flash', useThinkingBudgetZero: true },
    { name: 'gemini-3.6-flash', useThinkingBudgetZero: false }
  ]

  let lastErr = 'Gagal menghubungi AI Gemini.'

  for (const m of modelsToTry) {
    const baseUrl = `https://generativelanguage.googleapis.com/v1beta/models/${m.name}:generateContent`
    const url = isStandardKey ? `${baseUrl}?key=${encodeURIComponent(apiKey)}` : baseUrl
    const headers: Record<string, string> = { 'Content-Type': 'application/json' }
    if (!isStandardKey) {
      headers['x-goog-api-key'] = apiKey
    }

    const generationConfig: Record<string, any> = {
      temperature: 0.1,
      maxOutputTokens: 2048,
      response_mime_type: 'application/json'
    }
    if (m.useThinkingBudgetZero) {
      generationConfig.thinkingConfig = { thinkingBudget: 0 }
    }

    const payload = {
      contents: [
        {
          parts: [
            { text: prompt },
            { inline_data: { mime_type: mimeType, data: base64 } }
          ]
        }
      ],
      generationConfig
    }

    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 22000)

    try {
      const resp = await fetch(url, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload),
        signal: controller.signal
      })
      clearTimeout(timer)
      const json: any = await resp.json().catch(() => ({}))

      if (!resp.ok) {
        lastErr = json?.error?.message || `Gemini API HTTP ${resp.status}`
        if (resp.status === 429 || resp.status === 404 || resp.status === 400 || resp.status >= 500) {
          continue // try fallback model
        }
        return { ok: false, error: `API Error (HTTP ${resp.status}): ${lastErr}` }
      }

      let text = String(json?.candidates?.[0]?.content?.parts?.[0]?.text || '')
      text = text.replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim()

      try {
        const parsed = JSON.parse(text)
        if (parsed && typeof parsed.count !== 'undefined') {
          const points = Array.isArray(parsed.points) ? parsed.points : []
          const boxes = Array.isArray(parsed.boxes) ? parsed.boxes : []
          return {
            ok: true,
            model: m.name,
            count: Math.max(0, Math.round(Number(parsed.count || 0))),
            notes: String(parsed.notes || ''),
            points,
            boxes
          }
        }
      } catch {
        const numMatch = text.match(/(\d+)/)
        if (numMatch) {
          return {
            ok: true,
            model: m.name,
            count: Number(numMatch[1]),
            notes: text.slice(0, 80),
            points: [],
            boxes: []
          }
        }
      }

      return { ok: false, error: 'AI tidak bisa menghitung pipa dari foto ini. Coba foto lebih dekat & jelas.' }
    } catch (err: any) {
      clearTimeout(timer)
      lastErr = err?.name === 'AbortError' ? `Model ${m.name} terlalu lambat (timeout 22 detik)` : (err?.message || 'Koneksi ke server AI gagal.')
    }
  }

  return { ok: false, error: lastErr }
})
